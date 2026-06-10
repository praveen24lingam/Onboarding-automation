import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { encrypt } from '../../common/helpers/encryption.helper';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdatePersonalDetailsDto } from './dto/update-personal-details.dto';

@Injectable()
export class EmployeesRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(options: { stage?: string; status?: string; managerId?: string; buddyId?: string; page: number; limit: number; search?: string }) {
    const page = Math.max(Number(options.page) || 1, 1);
    const limit = Math.max(Number(options.limit) || 20, 1);
    const where: Prisma.EmployeeProfileWhereInput = {
      ...(options.stage ? { currentStage: options.stage } : {}),
      ...(options.status ? { status: options.status } : {}),
      ...(options.managerId ? { managerId: options.managerId } : {}),
      ...(options.buddyId ? { buddyId: options.buddyId } : {}),
      ...(options.search
        ? {
            user: {
              deletedAt: null,
              OR: [
                { name: { contains: options.search, mode: 'insensitive' } },
                { email: { contains: options.search, mode: 'insensitive' } },
              ],
            },
          }
        : { user: { deletedAt: null } }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.employeeProfile.findMany({
        where,
        include: {
          user: true,
          manager: true,
          buddy: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.employeeProfile.count({ where }),
    ]);

    return {
      data: data.map((employee) => this.stripPersonalDetails(employee)),
      meta: { page, total },
    };
  }

  async findById(id: string, includePersonal = false) {
    const employee = await this.prisma.employeeProfile.findFirst({
      where: { id, user: { deletedAt: null } },
      include: {
        user: true,
        manager: true,
        buddy: true,
        onboardingJourney: true,
        personalDetails: includePersonal,
      },
    });
    if (!employee) throw new NotFoundException('Employee not found');
    return employee;
  }

  async findByUserId(userId: string) {
    return this.prisma.employeeProfile.findFirst({
      where: { userId, user: { deletedAt: null } },
      include: {
        user: true,
        manager: true,
        buddy: true,
        onboardingJourney: true,
        personalDetails: true,
      },
    });
  }

  async findByWorkEmail(email: string) {
    return this.prisma.user.findFirst({ where: { email, deletedAt: null } });
  }

  async findByPersonalEmail(personalEmail: string) {
    return this.prisma.employeePersonalDetails.findFirst({
      where: { personalEmail },
      include: { employeeProfile: { include: { user: true } } },
    });
  }

  async create(data: {
    user: { email: string; name: string; role: string };
    profile: { dateOfJoining: Date; department?: string; designation?: string; managerId?: string; buddyId?: string };
    personal: { personalEmail: string };
  }) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: data.user });
      const profile = await tx.employeeProfile.create({
        data: {
          userId: user.id,
          dateOfJoining: data.profile.dateOfJoining,
          department: data.profile.department,
          designation: data.profile.designation,
          managerId: data.profile.managerId,
          buddyId: data.profile.buddyId,
        },
      });
      const personalDetails = await tx.employeePersonalDetails.create({
        data: {
          employeeProfileId: profile.id,
          personalEmail: data.personal.personalEmail,
        },
      });
      const journey = await tx.onboardingJourney.create({
        data: {
          employeeProfileId: profile.id,
        },
      });
      const credentialsGate = await tx.approvalGate.create({
        data: {
          employeeProfileId: profile.id,
          gateType: 'CREDENTIALS_EMAIL_DRAFT',
          status: 'PENDING',
        },
      });
      return { user, profile, personalDetails, journey, credentialsGate };
    });
  }

  async updateProfile(id: string, data: UpdateEmployeeDto) {
    return this.prisma.$transaction(async (tx) => {
      const profile = await tx.employeeProfile.update({
        where: { id },
        data: {
          ...(data.department !== undefined ? { department: data.department } : {}),
          ...(data.designation !== undefined ? { designation: data.designation } : {}),
          ...(data.dateOfJoining ? { dateOfJoining: new Date(data.dateOfJoining) } : {}),
          ...(data.managerId !== undefined ? { managerId: data.managerId } : {}),
          ...(data.buddyId !== undefined ? { buddyId: data.buddyId } : {}),
        },
        include: { user: true, manager: true, buddy: true, onboardingJourney: true, personalDetails: true },
      });

      if (data.name !== undefined) {
        await tx.user.update({ where: { id: profile.userId }, data: { name: data.name } });
      }

      return tx.employeeProfile.findFirst({
        where: { id },
        include: { user: true, manager: true, buddy: true, onboardingJourney: true, personalDetails: true },
      });
    });
  }

  async updatePersonalDetails(employeeProfileId: string, data: UpdatePersonalDetailsDto) {
    const existing = await this.prisma.employeePersonalDetails.findFirst({
      where: { employeeProfileId },
    });
    const payload = {
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.address !== undefined ? { address: data.address } : {}),
      ...(data.emergencyContactName !== undefined ? { emergencyContactName: data.emergencyContactName } : {}),
      ...(data.emergencyContactPhone !== undefined ? { emergencyContactPhone: data.emergencyContactPhone } : {}),
      ...(data.bankAccountNumber !== undefined ? { bankAccountNumber: encrypt(data.bankAccountNumber) } : {}),
      ...(data.bankIfsc !== undefined ? { bankIfsc: data.bankIfsc } : {}),
      ...(data.profilePhotoUrl !== undefined ? { profilePhotoUrl: data.profilePhotoUrl } : {}),
    };
    if (existing) {
      return this.prisma.employeePersonalDetails.update({
        where: { employeeProfileId },
        data: payload,
      });
    }
    return this.prisma.employeePersonalDetails.create({
      data: {
        employeeProfileId,
        personalEmail: '',
        ...payload,
      },
    });
  }

  async softDeleteEmployee(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const profile = await tx.employeeProfile.findFirst({ where: { id }, include: { user: true, onboardingJourney: true } });
      if (!profile) throw new NotFoundException('Employee not found');
      await tx.user.update({ where: { id: profile.userId }, data: { deletedAt: new Date() } });
      await tx.onboardingJourney.updateMany({
        where: { employeeProfileId: id },
        data: { archivedAt: new Date() },
      });
      return tx.employeeProfile.update({
        where: { id },
        data: { status: 'ARCHIVED' },
      });
    });
  }

  async assignTasks(employeeProfileId: string, stageStartedAt: Date) {
    const tasks = await this.prisma.task.findMany({
      where: { stage: 'PRE_BOARDING', isActive: true },
    });
    if (!tasks.length) return [];
    const rows = tasks.map((task) => ({
      employeeProfileId,
      taskId: task.id,
      dueDate: new Date(stageStartedAt.getTime() + task.dueDaysFromStageStart * 24 * 60 * 60 * 1000),
      stageStartedAt,
    }));
    return this.prisma.employeeTask.createMany({ data: rows });
  }

  async createAuditLog(data: {
    actorId?: string;
    action: string;
    entityType: string;
    entityId: string;
    oldValues?: Prisma.InputJsonObject;
    newValues?: Prisma.InputJsonObject;
  }) {
    return this.prisma.auditLog.create({
      data: {
        actorId: data.actorId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        ...(data.oldValues ? { oldValues: data.oldValues } : {}),
        ...(data.newValues ? { newValues: data.newValues } : {}),
      },
    });
  }

  private stripPersonalDetails(employee: any) {
    const { personalDetails, ...rest } = employee;
    return rest;
  }
}
