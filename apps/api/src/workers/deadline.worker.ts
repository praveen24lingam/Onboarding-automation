import { Queue } from 'bullmq';
import { NotificationsService } from '../modules/notifications/notifications.service';
import { JourneyService } from '../modules/journey/journey.service';

export class DeadlineWorker {
  private readonly queue = new Queue('communication', {
    connection: { host: process.env.REDIS_HOST ?? 'localhost', port: Number(process.env.REDIS_PORT ?? 6379) },
  });

  constructor(
    private notificationsService: NotificationsService,
    private journeyService: JourneyService,
  ) {}

  async process() {
    const tasks = await this.notificationsService.getDeadlineCandidates();
    const pncAlerted = new Set<string>();

    for (const task of tasks) {
      const daysOverdue = Math.floor((Date.now() - task.dueDate.getTime()) / 86400000);
      if (daysOverdue === 0) {
        await this.queue.add('send_email', {
          to: task.employeeProfile.user.email,
          templateId: 'task_reminder',
          variables: { name: task.employeeProfile.user.name, taskTitle: task.task.title, dueDate: task.dueDate },
        });
      }
      if (daysOverdue === 3) {
        for (const user of [task.employeeProfile.manager, task.employeeProfile.buddy].filter(Boolean)) {
          await this.queue.add('send_email', {
            to: user!.email,
            templateId: user!.id === task.employeeProfile.managerId ? 'escalation_manager' : 'escalation_buddy',
            variables: { employeeName: task.employeeProfile.user.name, taskTitle: task.task.title, daysOverdue },
          });
        }
      }
      if (daysOverdue === 5 && !pncAlerted.has(task.employeeProfileId)) {
        pncAlerted.add(task.employeeProfileId);
        await this.journeyService.calculateStatus(task.employeeProfileId);
      }
    }
    return { processed: tasks.length };
  }
}
