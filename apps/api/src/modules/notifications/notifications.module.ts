import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NotificationsController } from './notifications.controller';
import { NotificationsRepository } from './notifications.repository';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { AuditModule } from '../audit/audit.module';
import { JourneyModule } from '../journey/journey.module';
import { NotificationWorker } from '../../workers/notification.worker';
import { DeadlineWorker } from '../../workers/deadline.worker';

@Module({
  imports:[AuditModule, JourneyModule],
  controllers:[NotificationsController],
  providers:[NotificationsService, NotificationsRepository, PrismaService, JwtAuthGuard, NotificationWorker, DeadlineWorker],
  exports:[NotificationsService],
})
export class NotificationsModule {}
