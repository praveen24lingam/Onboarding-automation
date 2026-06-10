import { Module, Global } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditController } from './audit.controller';
import { AdminController } from './admin.controller';
import { AuditRepository } from './audit.repository';
import { AuditService } from './audit.service';

@Global()
@Module({
  controllers: [AuditController, AdminController],
  providers: [AuditService, AuditRepository, PrismaService],
  exports: [AuditService],
})
export class AuditModule {}
