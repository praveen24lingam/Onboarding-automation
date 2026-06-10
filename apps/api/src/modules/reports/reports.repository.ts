import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
@Injectable()
export class ReportsRepository {
 constructor(private prisma:PrismaService){}
 private pagination(filters:any) {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.max(Number(filters.limit) || 20, 1);
  return { page, limit, skip: (page - 1) * limit };
 }
 private baseWhere(filters:any): Prisma.EmployeeProfileWhereInput {
  return {
   user: { deletedAt: null },
   ...(filters.stage ? { currentStage: filters.stage } : {}),
   ...(filters.department ? { department: filters.department } : {}),
   ...(filters.startDate || filters.endDate ? { dateOfJoining: { ...(filters.startDate ? { gte: new Date(filters.startDate) } : {}), ...(filters.endDate ? { lte: new Date(filters.endDate) } : {}) } } : {}),
  };
 }
 async getActiveOnboarding(filters:any){
  const { page, limit, skip } = this.pagination(filters);
  const where = { ...this.baseWhere(filters), status: { not: 'ARCHIVED' } };
  const [data,total] = await this.prisma.$transaction([
   this.prisma.employeeProfile.findMany({ where, include:{ user:true, onboardingJourney:true }, skip, take:limit, orderBy:{ dateOfJoining:'asc' } }),
   this.prisma.employeeProfile.count({ where }),
  ]);
  return { data, meta:{ page, limit, total } };
 }
 async getCompletionReport(filters:any){
  const { page, limit, skip } = this.pagination(filters);
  const where = { ...this.baseWhere(filters), currentStage:'COMPLETED' };
  const [data,total] = await this.prisma.$transaction([
   this.prisma.employeeProfile.findMany({ where, include:{ user:true, onboardingJourney:true }, skip, take:limit }),
   this.prisma.employeeProfile.count({ where }),
  ]);
  return { data, meta:{ page, limit, total } };
 }
 async getDelayReport(filters:any){
  const { page, limit, skip } = this.pagination(filters);
  const where = { ...this.baseWhere(filters), status:'DELAYED' };
  const [data,total] = await this.prisma.$transaction([
   this.prisma.employeeProfile.findMany({ where, include:{ user:true, employeeTasks:{ where:{ status:'PENDING', dueDate:{ lt:new Date() } }, include:{ task:true } } }, skip, take:limit }),
   this.prisma.employeeProfile.count({ where }),
  ]);
  return { data, meta:{ page, limit, total } };
 }
 async getUpcomingJoiners(filters:any){
  const { page, limit, skip } = this.pagination(filters);
  const now = new Date();
  const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const where = { ...this.baseWhere(filters), dateOfJoining:{ gte: now, lte: in30 } };
  const [data,total] = await this.prisma.$transaction([
   this.prisma.employeeProfile.findMany({ where, include:{ user:true, manager:true, buddy:true }, skip, take:limit, orderBy:{ dateOfJoining:'asc' } }),
   this.prisma.employeeProfile.count({ where }),
  ]);
  return { data, meta:{ page, limit, total } };
 }
}
