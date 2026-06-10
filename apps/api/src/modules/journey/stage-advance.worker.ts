import { Injectable } from '@nestjs/common';
import { Queue, Worker, Job } from 'bullmq';
import { JourneyService } from './journey.service';

@Injectable()
export class StageAdvanceWorker {
  private readonly queue = new Queue('stage_advance', {
    connection: { host: process.env.REDIS_HOST ?? 'localhost', port: Number(process.env.REDIS_PORT ?? 6379) },
  });

  constructor(private journeyService: JourneyService) {
    new Worker('stage_advance', (job) => this.processJob(job), {
      connection: { host: process.env.REDIS_HOST ?? 'localhost', port: Number(process.env.REDIS_PORT ?? 6379) },
    });
  }

  async processJob(job: Job) {
    if (job.name === 'check_advancement') {
      return this.journeyService.checkAndAdvanceStage(job.data.employeeProfileId);
    }
    if (job.name === 'recalculate_status') {
      return this.journeyService.calculateStatus(job.data.employeeProfileId);
    }
    if (job.name === 'recalculate_all') {
      const employees = await this.journeyService.getActiveEmployeeIds();
      await Promise.all(employees.map((employee) => this.queue.add('recalculate_status', { employeeProfileId: employee.id })));
      return { enqueued: employees.length };
    }
    return null;
  }

  async enqueueDailyStatusRecalculation() {
    return this.queue.add('recalculate_all', {}, { repeat: { pattern: '0 6 * * *' } });
  }
}
