import { Worker, Queue } from 'bullmq';
import axios from 'axios';
import { NotificationsService } from '../modules/notifications/notifications.service';

export class NotificationWorker {
  private readonly dlq = new Queue('communication_dlq', {
    connection: { host: process.env.REDIS_HOST ?? 'localhost', port: Number(process.env.REDIS_PORT ?? 6379) },
  });

  constructor(private notificationsService: NotificationsService) {
    new Worker('communication', (job) => this.processJob(job), {
      connection: { host: process.env.REDIS_HOST ?? 'localhost', port: Number(process.env.REDIS_PORT ?? 6379) },
    });
  }

  async processJob(job: any) {
    try {
      if (job.name === 'send_in_app_notification') {
        return this.notificationsService.createInAppNotification(job.data);
      }
      if (job.name === 'send_email') {
        if (!process.env.SENDGRID_API_KEY) return { skipped: true, reason: 'SENDGRID_API_KEY missing' };
        return axios.post(
          'https://api.sendgrid.com/v3/mail/send',
          {
            personalizations: [{ to: [{ email: job.data.to }], dynamic_template_data: job.data.variables }],
            from: { email: process.env.SENDGRID_FROM_EMAIL ?? 'no-reply@navgurukul.org' },
            template_id: job.data.templateId,
          },
          { headers: { Authorization: `Bearer ${process.env.SENDGRID_API_KEY}` } },
        );
      }
      return null;
    } catch (error) {
      if ((job.attemptsMade ?? 0) >= 2) await this.dlq.add(job.name, { ...job.data, failedReason: String(error) });
      throw error;
    }
  }
}
