import { ForbiddenException, Injectable, ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditService } from '../audit/audit.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdatePersonalDetailsDto } from './dto/update-personal-details.dto';
import { EmployeesRepository } from './employees.repository';

export type JwtUser = {
  id?: string;
  sub?: string;
  email: string;
  role: string;
};

@Injectable()
export class EmployeesService {
  constructor(
    private employeesRepository: EmployeesRepository,
    private events: EventEmitter2,
    private auditService: AuditService,
  ) {}

  async getAll(query: { stage?: string; status?: string; page?: number; limit?: number; search?: string }, actor: JwtUser) {
    if (actor.role === 'EMPLOYEE') {
      throw new ForbiddenException();
    }
    const filter: any = { ...query, page: query.page ?? 1, limit: query.limit ?? 20 };
    if (actor.role === 'MANAGER') filter.managerId = this.actorId(actor);
    if (actor.role === 'BUDDY') filter.buddyId = this.actorId(actor);
    return this.employeesRepository.findAll(filter);
  }

  async getMe(actor: JwtUser) {
    if (actor.role !== 'EMPLOYEE') throw new ForbiddenException();
    const actorId = this.actorId(actor);
    if (!actorId) throw new ForbiddenException();
    const employee = await this.employeesRepository.findByUserId(actorId);
    if (!employee) throw new ForbiddenException();
    return employee;
  }

  async getById(id: string, actor: JwtUser) {
    const employee = await this.employeesRepository.findById(id, actor.role === 'PNC');
    this.assertScope(employee, actor);
    return employee;
  }

  async create(dto: CreateEmployeeDto, actor: JwtUser) {
    const workEmail = await this.employeesRepository.findByWorkEmail(dto.workEmail);
    if (workEmail) throw new ConflictException('Email already registered');

    const personalEmail = await this.employeesRepository.findByPersonalEmail(dto.personalEmail);
    if (personalEmail) throw new ConflictException('Personal email already registered');

    const created = await this.employeesRepository.create({
      user: { email: dto.workEmail, name: dto.name, role: 'EMPLOYEE' },
      profile: {
        dateOfJoining: new Date(dto.dateOfJoining),
        department: dto.department,
        designation: dto.designation,
        managerId: dto.managerId,
        buddyId: dto.buddyId,
      },
      personal: { personalEmail: dto.personalEmail },
    });

    const stageStartedAt = new Date(new Date(dto.dateOfJoining).getTime() - 3 * 24 * 60 * 60 * 1000);
    await this.employeesRepository.assignTasks(created.profile.id, stageStartedAt);
    this.events.emit('employee.created', { employeeId: created.profile.id, userId: created.user.id });

    await this.auditService.log({
      actorId: this.actorId(actor),
      action: 'EMPLOYEE_CREATED',
      entityType: 'EmployeeProfile',
      entityId: created.profile.id,
      newValues: this.auditPayload(created),
    });

    return created;
  }

  async updateProfile(id: string, dto: UpdateEmployeeDto | UpdatePersonalDetailsDto, actor: JwtUser) {
    const employee = await this.employeesRepository.findById(id, true);
    this.assertScope(employee, actor);

    if (actor.role === 'EMPLOYEE' && employee.userId !== this.actorId(actor)) {
      throw new ForbiddenException();
    }

    const oldValues = this.auditPayload(employee);
    const updated =
      actor.role === 'EMPLOYEE'
        ? await this.employeesRepository.updatePersonalDetails(id, dto as UpdatePersonalDetailsDto)
        : await this.employeesRepository.updateProfile(id, dto as UpdateEmployeeDto);

    await this.auditService.log({
      actorId: this.actorId(actor),
      action: 'EMPLOYEE_UPDATED',
      entityType: 'EmployeeProfile',
      entityId: id,
      oldValues,
      newValues: this.auditPayload(updated),
    });

    return updated;
  }

  async assignManagers(id: string, dto: { managerId?: string; buddyId?: string }, actor: JwtUser) {
    if (actor.role !== 'PNC') throw new ForbiddenException();
    const employee = await this.employeesRepository.findById(id, true);
    const oldValues = this.auditPayload(employee);
    const updated = await this.employeesRepository.updateProfile(id, dto);
    await this.auditService.log({
      actorId: this.actorId(actor),
      action: dto.managerId ? 'EMPLOYEE_MANAGER_REASSIGNED' : 'EMPLOYEE_BUDDY_REASSIGNED',
      entityType: 'EmployeeProfile',
      entityId: id,
      oldValues,
      newValues: this.auditPayload(updated),
    });
    return updated;
  }

  async deactivate(id: string, actor: JwtUser) {
    if (actor.role !== 'PNC') throw new ForbiddenException();
    const employee = await this.employeesRepository.findById(id, true);
    const updated = await this.employeesRepository.softDeleteEmployee(id);
    this.events.emit('employee.deactivated', { employeeId: id, actorId: this.actorId(actor) });
    await this.auditService.log({
      actorId: this.actorId(actor),
      action: 'EMPLOYEE_DEACTIVATED',
      entityType: 'EmployeeProfile',
      entityId: id,
      oldValues: this.auditPayload(employee),
      newValues: this.auditPayload(updated),
    });
    return { message: 'Employee deactivated' };
  }

  assertScope(employee: any, actor: JwtUser) {
    if (actor.role === 'PNC') return;
    if (actor.role === 'MANAGER' && employee.managerId === this.actorId(actor)) return;
    if (actor.role === 'BUDDY' && employee.buddyId === this.actorId(actor)) return;
    if (actor.role === 'EMPLOYEE' && employee.userId === this.actorId(actor)) return;
    throw new ForbiddenException();
  }

  private actorId(actor: JwtUser) {
    return actor.sub ?? actor.id;
  }

  private auditPayload(value: any): Prisma.InputJsonObject {
    return JSON.parse(JSON.stringify(value));
  }
}
