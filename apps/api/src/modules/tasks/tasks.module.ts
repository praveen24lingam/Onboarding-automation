import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TasksController } from './tasks.controller';
import { TasksRepository } from './tasks.repository';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  controllers: [TasksController],
  providers: [TasksService, TasksRepository, PrismaService, JwtAuthGuard, RolesGuard],
  exports: [TasksService, TasksRepository],
})
export class TasksModule {}
