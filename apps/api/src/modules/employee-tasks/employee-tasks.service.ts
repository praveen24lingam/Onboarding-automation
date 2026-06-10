import { ForbiddenException, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditService } from '../audit/audit.service';
import { JourneyService } from '../journey/journey.service';
import { EmployeeTasksRepository } from './employee-tasks.repository';

@Injectable()
export class EmployeeTasksService {
  constructor(
    private employeeTasksRepository: EmployeeTasksRepository,
    private journeyService: JourneyService,
    private auditService: AuditService,
    private events: EventEmitter2,
  ) {}

  async getTasksForEmployee(employeeProfileId: string, actor: any) {
    const employee = await this.journeyService.getJourney(employeeProfileId).then((j) => j.employeeProfile);
    this.journeyService.assertScope(employee, actor);
    const tasks = await this.employeeTasksRepository.findAllForEmployee(employeeProfileId);
    const grouped = tasks.reduce((acc: any, task: any) => {
      const stage = task.task.stage;
      acc[stage] = acc[stage] || [];
      acc[stage].push(task);
      return acc;
    }, {});
    return Object.entries(grouped).map(([stage, items]) => ({ stage, tasks: items }));
  }

  async getTaskDetail(employeeProfileId: string, taskId: string, actor: any) {
    const employee = await this.journeyService.getJourney(employeeProfileId).then((j) => j.employeeProfile);
    this.journeyService.assertScope(employee, actor);
    return this.employeeTasksRepository.findOne(employeeProfileId, taskId);
  }

  async confirmTask(employeeProfileId: string, taskId: string, actor: any) {
    const task = await this.employeeTasksRepository.findOne(employeeProfileId, taskId);
    const actorId = actor.sub ?? actor.id;
    if (actor.role !== 'PNC') {
      if (task.task.reviewType === 'MANAGER_CONFIRMED' && task.employeeProfile?.managerId !== actorId) throw new ForbiddenException();
      if (task.task.reviewType === 'BUDDY_CONFIRMED' && task.employeeProfile?.buddyId !== actorId) throw new ForbiddenException();
      if (task.task.reviewType === 'AUTO_COMPLETE') throw new ForbiddenException();
    }
    const updated = await this.employeeTasksRepository.confirmTask(task.id);
    this.events.emit('task.approved', { employeeProfileId, taskId });
    await this.auditService.log({
      actorId,
      action: 'TASK_CONFIRMED',
      entityType: 'EmployeeTask',
      entityId: updated.id,
      newValues: { status: updated.status },
    });
    await this.journeyService.checkAndAdvanceStage(employeeProfileId);
    return updated;
  }
}
