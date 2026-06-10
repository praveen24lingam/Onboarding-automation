import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(options: { role?: string; page: number; limit: number }) {
    const page = Math.max(Number(options.page) || 1, 1);
    const limit = Math.max(Number(options.limit) || 20, 1);
    const where = {
      deletedAt: null,
      ...(options.role ? { role: options.role } : {}),
    };

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data: users, meta: { page, total } };
  }

  async findById(id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, deletedAt: null } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findFirst({ where: { email, deletedAt: null } });
  }

  async create(data: CreateUserDto) {
    return this.prisma.user.create({ data });
  }

  async update(id: string, data: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
    });
  }

  async softDelete(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async countByRole(role: string) {
    return this.prisma.user.count({ where: { role, deletedAt: null } });
  }

  async createAuditLog(data: {
    actorId?: string;
    action: string;
    entityType: string;
    entityId: string;
    oldValues?: Prisma.InputJsonObject;
    newValues?: Prisma.InputJsonObject;
  }) {
    const auditData: Prisma.AuditLogUncheckedCreateInput = {
      actorId: data.actorId,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      ...(data.oldValues ? { oldValues: data.oldValues } : {}),
      ...(data.newValues ? { newValues: data.newValues } : {}),
    };

    return this.prisma.auditLog.create({
      data: auditData,
    });
  }
}
