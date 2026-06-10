import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { JourneyModule } from '../journey/journey.module';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ApprovalGatesController } from './approval-gates.controller';
import { ApprovalGatesRepository } from './approval-gates.repository';
import { ApprovalGatesService } from './approval-gates.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports:[AuditModule, JourneyModule],
  controllers:[ApprovalGatesController],
  providers:[ApprovalGatesService, ApprovalGatesRepository, PrismaService, JwtAuthGuard, RolesGuard],
})
export class ApprovalGatesModule {}
