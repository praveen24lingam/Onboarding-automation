import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class JourneyRepository {
  constructor(private prisma: PrismaService) {}

  async findByEmployeeId(employeeProfileId: string) {
    const journey = await this.prisma.onboardingJourney.findFirst({
      where: { employeeProfileId },
      include: {
        employeeProfile: {
          include: {
            user: true,
            manager: true,
            buddy: true,
            employeeTasks: { include: { task: true } },
          },
        },
      },
    });
    if (!journey) throw new NotFoundException('Journey not found');
    return journey;
  }

  async findAllMandatoryTasksForStage(employeeProfileId: string, stage: string) {
    return this.prisma.employeeTask.findMany({
      where: { employeeProfileId, task: { stage, isMandatory: true } },
      include: { task: true },
    });
  }

  async checkGate(employeeProfileId: string, gateType: string) {
    return this.prisma.approvalGate.findFirst({
      where: { employeeProfileId, gateType },
    });
  }

  async ensureGate(employeeProfileId: string, gateType: string) {
    return this.prisma.approvalGate.upsert({
      where: { employeeProfileId_gateType: { employeeProfileId, gateType } },
      create: { employeeProfileId, gateType, status: 'PENDING' },
      update: {},
    });
  }

  async advanceStage(employeeProfileId: string, newStage: string) {
    return this.prisma.$transaction(async (tx) => {
      const employee = await tx.employeeProfile.update({
        where: { id: employeeProfileId },
        data: { currentStage: newStage, status: 'ON_TRACK' },
        include: { user: true, manager: true, buddy: true, onboardingJourney: true, personalDetails: true },
      });
      if (newStage === 'COMPLETED') {
        await tx.onboardingJourney.updateMany({
          where: { employeeProfileId },
          data: { completedAt: new Date() },
        });
      }
      return employee;
    });
  }

  async setStatus(employeeProfileId: string, status: string) {
    return this.prisma.employeeProfile.update({
      where: { id: employeeProfileId },
      data: { status },
    });
  }

  async assignTasksForStage(employeeProfileId: string, stage: string, stageStartedAt: Date) {
    const tasks = await this.prisma.task.findMany({
      where: { stage, isActive: true },
      orderBy: { sequenceOrder: 'asc' },
    });
    for (const task of tasks) {
      await this.prisma.employeeTask.upsert({
        where: { employeeProfileId_taskId: { employeeProfileId, taskId: task.id } },
        create: {
          employeeProfileId,
          taskId: task.id,
          status: 'PENDING',
          dueDate: new Date(stageStartedAt.getTime() + task.dueDaysFromStageStart * 24 * 60 * 60 * 1000),
          stageStartedAt,
        },
        update: {},
      });
    }
    return tasks.length;
  }

  async findPendingTasks(employeeProfileId: string) {
    return this.prisma.employeeTask.findMany({
      where: { employeeProfileId, status: { in: ['PENDING', 'REVISION_REQUESTED', 'SUBMITTED'] } },
      include: { employeeProfile: true, task: true },
    });
  }

  async findAllActiveEmployees() {
    return this.prisma.employeeProfile.findMany({
      where: { status: { not: 'ARCHIVED' }, user: { deletedAt: null } },
      select: { id: true },
    });
  }
}
