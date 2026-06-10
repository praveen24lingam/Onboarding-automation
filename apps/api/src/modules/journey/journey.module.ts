import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PrismaService } from '../../common/prisma/prisma.service';
import { JourneyController } from './journey.controller';
import { JourneyRepository } from './journey.repository';
import { JourneyService } from './journey.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StageAdvanceWorker } from './stage-advance.worker';

@Module({
  imports: [AuditModule],
  controllers: [JourneyController],
  providers: [JourneyService, JourneyRepository, PrismaService, JwtAuthGuard, RolesGuard, StageAdvanceWorker],
  exports: [JourneyService, JourneyRepository],
})
export class JourneyModule {}
