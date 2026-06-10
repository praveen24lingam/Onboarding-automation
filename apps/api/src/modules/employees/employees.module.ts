import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuditModule } from '../audit/audit.module';
import { EmployeesController } from './employees.controller';
import { EmployeesRepository } from './employees.repository';
import { EmployeesService } from './employees.service';

@Module({
  imports: [AuditModule],
  controllers: [EmployeesController],
  providers: [EmployeesService, EmployeesRepository, PrismaService, JwtAuthGuard, RolesGuard],
  exports: [EmployeesService, EmployeesRepository],
})
export class EmployeesModule {}
