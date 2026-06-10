import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class SubmissionsRepository {
  constructor(private prisma: PrismaService) {}
  findAllPendingReview(page: number, limit: number) {
    const skip = (page - 1) * limit;
    return this.prisma.$transaction([
      this.prisma.submission.findMany({
        where: { reviewStatus: 'PENDING' },
        include: { employeeTask: { include: { task: true, employeeProfile: { include: { user: true } } } } },
        skip,
        take: limit,
      }),
      this.prisma.submission.count({ where: { reviewStatus: 'PENDING' } }),
    ]).then(([data, total]) => ({ data, meta: { page, total } }));
  }
  findById(id: string) {
    return this.prisma.submission.findFirst({ where: { id }, include: { employeeTask: { include: { task: true, employeeProfile: { include: { user: true } } } }, reviewer: true } }).then((s)=>{ if(!s) throw new NotFoundException('Submission not found'); return s; });
  }
  findActiveForTask(employeeTaskId: string) { return this.prisma.submission.findFirst({ where: { employeeTaskId, isActive: true } }); }
  getMaxVersion(employeeTaskId: string) { return this.prisma.submission.aggregate({ where: { employeeTaskId }, _max: { version: true } }).then(r => r._max.version ?? 0); }
  deactivateAll(employeeTaskId: string) { return this.prisma.submission.updateMany({ where: { employeeTaskId }, data: { isActive: false } }); }
  createSubmission(data: any) { return this.prisma.submission.create({ data }); }
  updateReviewStatus(id: string, status: string, reviewerId: string, notes?: string) {
    return this.prisma.submission.update({
      where: { id },
      data: { reviewStatus: status, reviewedAt: new Date(), reviewerId, reviewerNotes: notes },
      include: { employeeTask: { include: { task: true, employeeProfile: { include: { user: true } } } }, reviewer: true },
    });
  }
}
