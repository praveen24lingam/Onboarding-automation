import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('api/v1/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PNC')
export class AdminController {
  private readonly connection = { url: process.env.REDIS_URL || 'redis://localhost:6379' };
  private readonly deadLetterQueue = new Queue('communication_dlq', { connection: this.connection });
  private readonly communicationQueue = new Queue('communication', { connection: this.connection });

  @Get('jobs')
  async listJobs() {
    const jobs = await this.deadLetterQueue.getJobs(['waiting', 'delayed', 'failed'], 0, 100);
    return jobs.map((job) => ({
      id: job.id,
      type: job.name,
      error: job.data?.error,
      failedAt: job.data?.failedAt,
      failedJob: job.data?.failedJob,
    }));
  }

  @Patch('jobs/:id/retry')
  async retry(@Param('id') id: string) {
    const job = await this.deadLetterQueue.getJob(id);
    const failedJob = job?.data?.failedJob;
    if (failedJob) {
      await this.communicationQueue.add(failedJob.type ?? 'retried_communication_job', failedJob);
      await job?.remove();
    }
    return { message: 'retry queued', id };
  }
}
