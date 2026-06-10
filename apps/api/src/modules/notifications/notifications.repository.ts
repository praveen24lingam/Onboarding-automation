import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class NotificationsRepository {
  constructor(private prisma: PrismaService) {}
  createNotification(data: any) {
    return this.prisma.notification.create({ data });
  }
  findAllForUser(userId: string, page: number, limit: number) {
    return this.prisma
      .$transaction([
        this.prisma.notification.findMany({
          where: { userId },
          orderBy: [{ isRead: 'asc' }, { createdAt: 'desc' }],
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.notification.count({ where: { userId, isRead: false } }),
      ])
      .then(([data, unreadCount]) => ({ data, meta: { page, total: data.length, unreadCount } }));
  }
  markAsRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true } });
  }
  markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
  }
  getUnreadCount(userId: string) {
    return this.prisma.notification.count({ where: { userId, isRead: false } });
  }
  async findPNCUsers() {
    return this.prisma.user.findMany({ where: { role: 'PNC', deletedAt: null } });
  }

  async findUserById(id: string) {
    return this.prisma.user.findFirst({ where: { id, deletedAt: null } });
  }

  async findEmployeeByProfileId(employeeProfileId: string) {
    return this.prisma.employeeProfile.findFirst({
      where: { id: employeeProfileId, user: { deletedAt: null } },
      include: { user: true, manager: true, buddy: true, personalDetails: true },
    });
  }

  async findSubmission(id: string) {
    return this.prisma.submission.findFirst({
      where: { id },
      include: { employeeTask: { include: { task: true, employeeProfile: { include: { user: true } } } } },
    });
  }

  async findTaskContext(employeeProfileId: string, taskId: string) {
    return this.prisma.employeeTask.findFirst({
      where: { employeeProfileId, taskId },
      include: { task: true, employeeProfile: { include: { user: true, manager: true, buddy: true } } },
    });
  }

  async findUpcomingPendingTasks() {
    return this.prisma.employeeTask.findMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
        employeeProfile: { status: { not: 'ARCHIVED' }, user: { deletedAt: null } },
      },
      include: {
        task: true,
        employeeProfile: { include: { user: true, manager: true, buddy: true } },
      },
    });
  }
}
