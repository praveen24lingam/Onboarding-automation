import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { JourneyModule } from '../journey/journey.module';
import { PrismaService } from '../../common/prisma/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { EmployeeTasksController } from './employee-tasks.controller';
import { EmployeeTasksRepository } from './employee-tasks.repository';
import { EmployeeTasksService } from './employee-tasks.service';

@Module({
  imports: [AuditModule, JourneyModule],
  controllers: [EmployeeTasksController],
  providers: [EmployeeTasksService, EmployeeTasksRepository, PrismaService, JwtAuthGuard],
  exports: [EmployeeTasksRepository],
})
export class EmployeeTasksModule {}
