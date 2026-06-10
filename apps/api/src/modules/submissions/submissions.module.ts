import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { EmployeeTasksModule } from '../employee-tasks/employee-tasks.module';
import { JourneyModule } from '../journey/journey.module';
import { PrismaService } from '../../common/prisma/prisma.service';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsRepository } from './submissions.repository';
import { SubmissionsService } from './submissions.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports:[AuditModule,EmployeeTasksModule,JourneyModule],
  controllers:[SubmissionsController],
  providers:[SubmissionsService,SubmissionsRepository,PrismaService,JwtAuthGuard,RolesGuard],
})
export class SubmissionsModule {}
