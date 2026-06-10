import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksRepository {
  constructor(private prisma: PrismaService) {}

  findAll(options: { stage?: string; isActive?: string; page: number; limit: number }) {
    const page = Math.max(options.page || 1, 1);
    const limit = Math.max(options.limit || 20, 1);
    const where: any = {
      ...(options.stage ? { stage: options.stage } : {}),
      ...(options.isActive !== undefined ? { isActive: options.isActive === 'true' } : {}),
    };
    return this.prisma.$transaction([
      this.prisma.task.findMany({ where, orderBy: { sequenceOrder: 'asc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.task.count({ where }),
    ]).then(([data, total]) => ({ data, meta: { page, total } }));
  }

  findById(id: string) {
    return this.prisma.task.findFirst({ where: { id } }).then((task) => {
      if (!task) throw new NotFoundException('Task not found');
      return task;
    });
  }

  findBySlug(slug: string) {
    return this.prisma.task.findFirst({ where: { slug } });
  }

  async create(dto: CreateTaskDto) {
    const exists = await this.findBySlug(dto.slug);
    if (exists) throw new ConflictException('Slug already exists');
    return this.prisma.task.create({ data: dto as any });
  }

  update(id: string, dto: UpdateTaskDto | { isActive: boolean }) {
    return this.prisma.task.update({ where: { id }, data: dto as any });
  }

  toggle(id: string) {
    return this.prisma.task.findFirst({ where: { id } }).then((task) => {
      if (!task) throw new NotFoundException('Task not found');
      return this.prisma.task.update({ where: { id }, data: { isActive: !task.isActive } });
    });
  }
}
