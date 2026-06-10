import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class EmployeeTasksRepository {
  constructor(private prisma: PrismaService) {}

  findAllForEmployee(employeeProfileId: string) {
    return this.prisma.employeeTask.findMany({
      where: { employeeProfileId },
      include: { task: true, submissions: true, employeeProfile: true },
      orderBy: { taskId: 'asc' },
    });
  }

  findOne(employeeProfileId: string, taskId: string) {
    return this.prisma.employeeTask.findFirst({
      where: { employeeProfileId, taskId },
      include: { task: true, submissions: true, employeeProfile: true },
    }).then((task) => {
      if (!task) throw new NotFoundException('Task not found');
      return task;
    });
  }

  findById(id: string) {
    return this.prisma.employeeTask.findFirst({
      where: { id },
      include: { task: true, submissions: true, employeeProfile: true },
    }).then((task) => {
      if (!task) throw new NotFoundException('Task not found');
      return task;
    });
  }

  markSubmitted(employeeTaskId: string) {
    return this.prisma.employeeTask.update({
      where: { id: employeeTaskId },
      data: { status: 'SUBMITTED' },
      include: { task: true, submissions: true, employeeProfile: true },
    });
  }

  markRevisionRequested(employeeTaskId: string) {
    return this.prisma.employeeTask.update({
      where: { id: employeeTaskId },
      data: { status: 'REVISION_REQUESTED', completedAt: null },
      include: { task: true, submissions: true, employeeProfile: true },
    });
  }

  confirmTask(employeeTaskId: string) {
    return this.prisma.employeeTask.update({
      where: { id: employeeTaskId },
      data: { status: 'APPROVED', completedAt: new Date() },
      include: { task: true, submissions: true, employeeProfile: true },
    });
  }
}
