import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ReportsController } from './reports.controller';
import { ReportsRepository } from './reports.repository';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
 controllers:[ReportsController],
 providers:[ReportsService,ReportsRepository,PrismaService,JwtAuthGuard,RolesGuard]
})
export class ReportsModule {}
