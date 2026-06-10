import { BadRequestException, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EmployeeStatus, OnboardingStage } from '@navgurukul/types';
import { AuditService } from '../audit/audit.service';
import { JourneyRepository } from './journey.repository';

const STAGE_ORDER = [
  OnboardingStage.PRE_BOARDING,
  OnboardingStage.JOINING_DAY,
  OnboardingStage.WARM_ONBOARDING,
  OnboardingStage.INDUCTION_CHALLENGE,
  OnboardingStage.COMPLETED,
];

const STAGE_GATE_MAP: Record<string, string> = {
  [OnboardingStage.PRE_BOARDING]: 'CREDENTIALS_EMAIL_DRAFT',
  [OnboardingStage.JOINING_DAY]: 'JOINING_DAY_CHECKLIST',
  [OnboardingStage.INDUCTION_CHALLENGE]: 'FINAL_ONBOARDING_SIGN_OFF',
};

const STAGE_ENTRY_GATE_MAP: Record<string, string> = {
  [OnboardingStage.JOINING_DAY]: 'JOINING_DAY_CHECKLIST',
  [OnboardingStage.INDUCTION_CHALLENGE]: 'FINAL_ONBOARDING_SIGN_OFF',
};

function getNextStage(currentStage: string): string | null {
  const idx = STAGE_ORDER.indexOf(currentStage as any);
  if (idx === -1 || idx === STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[idx + 1];
}

@Injectable()
export class JourneyService {
  constructor(
    private journeyRepository: JourneyRepository,
    private auditService: AuditService,
    private events: EventEmitter2,
  ) {}

  async getJourney(employeeProfileId: string) {
    return this.journeyRepository.findByEmployeeId(employeeProfileId);
  }

  async checkAndAdvanceStage(employeeProfileId: string) {
    const journey = await this.journeyRepository.findByEmployeeId(employeeProfileId);
    const employee = journey.employeeProfile;
    if (employee.status === OnboardingStage.ARCHIVED) return employee;

    const mandatoryTasks = await this.journeyRepository.findAllMandatoryTasksForStage(employeeProfileId, employee.currentStage);
    if (mandatoryTasks.some((t) => t.status !== 'APPROVED')) return employee;

    const gateType = STAGE_GATE_MAP[employee.currentStage];
    if (gateType) {
      const gate = await this.journeyRepository.checkGate(employeeProfileId, gateType);
      if (!gate || gate.status !== 'APPROVED') {
        await this.journeyRepository.setStatus(employeeProfileId, 'BLOCKED');
        this.events.emit('stage.blocked', { employeeProfileId, gateType });
        return employee;
      }
    }

    const nextStage = getNextStage(employee.currentStage);
    if (!nextStage) return employee;
    const updated = await this.journeyRepository.advanceStage(employeeProfileId, nextStage);
    await this.journeyRepository.assignTasksForStage(employeeProfileId, nextStage, new Date());
    await this.createEntryGateIfNeeded(employeeProfileId, nextStage);
    if (nextStage === OnboardingStage.COMPLETED) {
      this.events.emit('journey.completed', { employeeProfileId });
    }
    await this.auditService.log({
      action: 'STAGE_ADVANCED',
      entityType: 'EmployeeProfile',
      entityId: employeeProfileId,
      oldValues: { stage: employee.currentStage },
      newValues: { stage: nextStage },
      reason: 'Auto-advancement: all mandatory tasks approved',
    });
    this.events.emit('stage.advanced', { employeeProfileId, fromStage: employee.currentStage, toStage: nextStage });
    await this.calculateStatus(employeeProfileId);
    return updated;
  }

  async calculateStatus(employeeProfileId: string) {
    const journey = await this.journeyRepository.findByEmployeeId(employeeProfileId);
    const currentStatus = journey.employeeProfile.status;
    if (currentStatus === EmployeeStatus.ARCHIVED || currentStatus === EmployeeStatus.BLOCKED) {
      return journey.employeeProfile;
    }

    const pendingTasks = await this.journeyRepository.findPendingTasks(employeeProfileId);
    const now = Date.now();
    const twoDaysFromNow = now + 2 * 24 * 60 * 60 * 1000;
    let status: EmployeeStatus = EmployeeStatus.ON_TRACK;

    if (pendingTasks.some((task) => task.dueDate.getTime() < now)) {
      status = EmployeeStatus.DELAYED;
    } else if (pendingTasks.some((task) => task.dueDate.getTime() < twoDaysFromNow)) {
      status = EmployeeStatus.AT_RISK;
    }

    return this.journeyRepository.setStatus(employeeProfileId, status);
  }

  async getActiveEmployeeIds() {
    return this.journeyRepository.findAllActiveEmployees();
  }

  async manualAdvanceStage(employeeProfileId: string, reason: string, actor: any) {
    if (!reason) throw new BadRequestException('Reason is required');
    const journey = await this.journeyRepository.findByEmployeeId(employeeProfileId);
    const nextStage = getNextStage(journey.employeeProfile.currentStage);
    if (!nextStage) return journey.employeeProfile;
    const updated = await this.journeyRepository.advanceStage(employeeProfileId, nextStage);
    await this.journeyRepository.assignTasksForStage(employeeProfileId, nextStage, new Date());
    await this.createEntryGateIfNeeded(employeeProfileId, nextStage);
    await this.auditService.log({
      actorId: actor.sub,
      action: 'STAGE_ADVANCED',
      entityType: 'EmployeeProfile',
      entityId: employeeProfileId,
      oldValues: { stage: journey.employeeProfile.currentStage },
      newValues: { stage: nextStage },
      reason,
    });
    this.events.emit('stage.advanced', { employeeProfileId, fromStage: journey.employeeProfile.currentStage, toStage: nextStage });
    return updated;
  }

  private async createEntryGateIfNeeded(employeeProfileId: string, stage: string) {
    const gateType = STAGE_ENTRY_GATE_MAP[stage];
    if (!gateType) return;
    await this.journeyRepository.ensureGate(employeeProfileId, gateType);
  }

  async manualBlock(employeeProfileId: string, reason: string, actor: any) {
    if (!reason) throw new BadRequestException('Reason is required');
    const updated = await this.journeyRepository.setStatus(employeeProfileId, 'BLOCKED');
    await this.auditService.log({
      actorId: actor.sub,
      action: 'STAGE_BLOCKED',
      entityType: 'EmployeeProfile',
      entityId: employeeProfileId,
      reason,
    });
    this.events.emit('stage.blocked', { employeeProfileId, reason });
    return updated;
  }

  assertScope(employee: any, actor: any) {
    const actorId = actor.sub ?? actor.id;
    if (actor.role === 'PNC') return;
    if (actor.role === 'MANAGER' && employee.managerId === actorId) return;
    if (actor.role === 'BUDDY' && employee.buddyId === actorId) return;
    if (actor.role === 'EMPLOYEE' && employee.userId === actorId) return;
    throw new BadRequestException('You do not have permission to access this resource');
  }
}
