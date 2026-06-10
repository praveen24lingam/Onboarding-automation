import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Queue } from 'bullmq';
import { NotificationsRepository } from './notifications.repository';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class NotificationsService {
  private readonly communicationQueue = new Queue('communication', {
    connection: { host: process.env.REDIS_HOST ?? 'localhost', port: Number(process.env.REDIS_PORT ?? 6379) },
    defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 1000 } },
  });

  constructor(private repo: NotificationsRepository, private audit: AuditService) {}
  getNotifications(userId: string, page: number, limit: number) { return this.repo.findAllForUser(userId, page, limit); }
  markRead(id: string, actor: any) { return this.repo.markAsRead(id, actor.sub ?? actor.id); }
  markAllRead(actor: any) { return this.repo.markAllAsRead(actor.sub ?? actor.id); }
  async enqueueInAppNotification(userId: string, type: string, title: string, body?: string, relatedEntityType?: string, relatedEntityId?: string) {
    return this.communicationQueue.add('send_in_app_notification', { userId, type, title, body, relatedEntityType, relatedEntityId });
  }
  async createInAppNotification(data: any) {
    return this.repo.createNotification(data);
  }
  async enqueueSendEmail(to: string, templateId: string, variables: Record<string, unknown>) {
    return this.communicationQueue.add('send_email', { to, templateId, variables });
  }
  @OnEvent('employee.created') async handleEmployeeCreated(event: any) {
    const employee = await this.repo.findEmployeeByProfileId(event.employeeId);
    const pncUsers = await this.repo.findPNCUsers();
    if (employee?.personalDetails?.personalEmail) {
      await this.enqueueSendEmail(employee.personalDetails.personalEmail, 'magic_link', {
        name: employee.user.name,
        magicLinkUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/magic`,
        expiresIn: '72 hours',
      });
    }
    await Promise.all(pncUsers.map((user) => this.enqueueInAppNotification(user.id, 'INFO', 'NEW EMPLOYEE', `${employee?.user.name ?? 'A new employee'} was added`, 'EmployeeProfile', event.employeeId)));
  }
  @OnEvent('task.approved') async handleTaskApproved(event: any) {
    const ctx = await this.repo.findTaskContext(event.employeeProfileId, event.taskId);
    if (ctx) await this.enqueueSendEmail(ctx.employeeProfile.user.email, 'task_approved', { name: ctx.employeeProfile.user.name, taskTitle: ctx.task.title });
  }
  @OnEvent('task.revision_requested') async handleTaskRevisionRequested(event: any) {
    const submission = event.submissionId ? await this.repo.findSubmission(event.submissionId) : null;
    if (submission) await this.enqueueSendEmail(submission.employeeTask.employeeProfile.user.email, 'task_revision_requested', { name: submission.employeeTask.employeeProfile.user.name, taskTitle: submission.employeeTask.task.title, reviewerNotes: submission.reviewerNotes });
  }
  @OnEvent('stage.advanced') async handleStageAdvanced(event: any) {
    const employee = await this.repo.findEmployeeByProfileId(event.employeeProfileId);
    if (employee) await this.enqueueSendEmail(employee.user.email, 'stage_advanced', { name: employee.user.name, newStage: event.toStage });
  }
  @OnEvent('submission.created') async handleSubmissionCreated(event: any) {
    const pncUsers = await this.repo.findPNCUsers();
    await Promise.all(pncUsers.map((user) => this.enqueueInAppNotification(user.id, 'ACTION_REQUIRED', 'SUBMISSION READY FOR REVIEW', 'A submission is pending review', 'Submission', event.submissionId)));
  }
  @OnEvent('stage.blocked') async handleStageBlocked(event: any) {
    const pncUsers = await this.repo.findPNCUsers();
    await Promise.all(pncUsers.map((user) => this.enqueueInAppNotification(user.id, 'BLOCKED', 'EMPLOYEE BLOCKED', 'An employee is blocked in onboarding', 'EmployeeProfile', event.employeeProfileId)));
  }

  async getDeadlineCandidates() {
    return this.repo.findUpcomingPendingTasks();
  }
}
