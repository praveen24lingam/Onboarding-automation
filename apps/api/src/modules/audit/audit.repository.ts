import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class AuditRepository {
  constructor(private prisma: PrismaService) {}

  log(data: { actorId?: string; action: string; entityType: string; entityId: string; oldValues?: Prisma.InputJsonObject; newValues?: Prisma.InputJsonObject; reason?: string }) {
    return this.prisma.auditLog.create({
      data: {
        actorId: data.actorId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        reason: data.reason,
        ...(data.oldValues ? { oldValues: data.oldValues } : {}),
        ...(data.newValues ? { newValues: data.newValues } : {}),
      },
    });
  }

  findAll(filters: { actorId?: string; entityType?: string; entityId?: string; action?: string; startDate?: string; endDate?: string; page: number; limit: number }) {
    const page = Math.max(filters.page || 1, 1);
    const limit = Math.max(filters.limit || 20, 1);
    const where: any = {
      ...(filters.actorId ? { actorId: filters.actorId } : {}),
      ...(filters.entityType ? { entityType: filters.entityType } : {}),
      ...(filters.entityId ? { entityId: filters.entityId } : {}),
      ...(filters.action ? { action: filters.action } : {}),
      ...(filters.startDate || filters.endDate
        ? {
            createdAt: {
              ...(filters.startDate ? { gte: new Date(filters.startDate) } : {}),
              ...(filters.endDate ? { lte: new Date(filters.endDate) } : {}),
            },
          }
        : {}),
    };
    return this.prisma.$transaction([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { actor: true },
      }),
      this.prisma.auditLog.count({ where }),
    ]).then(([data, total]) => ({ data, meta: { page, total } }));
  }
}
