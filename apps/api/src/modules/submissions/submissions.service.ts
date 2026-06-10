import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { generatePresignedPutUrl, getPublicUrl } from '../../common/helpers/r2.helper';
import { AuditService } from '../audit/audit.service';
import { EmployeeTasksRepository } from '../employee-tasks/employee-tasks.repository';
import { JourneyService } from '../journey/journey.service';
import { SubmissionsRepository } from './submissions.repository';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { ReviewSubmissionDto } from './dto/review-submission.dto';

@Injectable()
export class SubmissionsService {
  constructor(
    private repo: SubmissionsRepository,
    private employeeTasksRepo: EmployeeTasksRepository,
    private journeyService: JourneyService,
    private audit: AuditService,
    private events: EventEmitter2,
  ) {}

  async getPendingReview(page: number, limit: number, actor: any) {
    if (actor.role !== 'PNC') throw new ForbiddenException();
    return this.repo.findAllPendingReview(page, limit);
  }

  async getById(id: string, actor: any) {
    const s = await this.repo.findById(id);
    if (actor.role !== 'PNC' && s.employeeTask.employeeProfile.userId !== (actor.sub ?? actor.id)) {
      throw new ForbiddenException();
    }
    return s;
  }

  async submit(employeeTaskId: string, dto: CreateSubmissionDto, actor: any) {
    const task = await this.employeeTasksRepo.findById(employeeTaskId);
    if (task.employeeProfile?.userId !== (actor.sub ?? actor.id)) throw new ForbiddenException();
    if (task.status === 'APPROVED') throw new BadRequestException('Task is already approved');
    if (!dto.reflectionText && !dto.fileUrl && !dto.linkUrl) {
      throw new BadRequestException('At least one of text, file, or link is required');
    }

    const maxVersion = await this.repo.getMaxVersion(employeeTaskId);
    await this.repo.deactivateAll(employeeTaskId);
    const reviewStatus = task.task.reviewType === 'AUTO_COMPLETE' ? 'APPROVED' : 'PENDING';
    const created = await this.repo.createSubmission({
      employeeTaskId,
      version: maxVersion + 1,
      isActive: true,
      reflectionText: dto.reflectionText,
      fileUrl: dto.fileUrl,
      linkUrl: dto.linkUrl,
      reviewStatus,
    });

    if (task.task.reviewType === 'AUTO_COMPLETE') {
      await this.employeeTasksRepo.confirmTask(employeeTaskId);
      this.events.emit('task.approved', { employeeProfileId: task.employeeProfileId, taskId: task.taskId, submissionId: created.id });
      await this.journeyService.checkAndAdvanceStage(task.employeeProfileId);
    } else {
      await this.employeeTasksRepo.markSubmitted(employeeTaskId);
      this.events.emit('submission.created', { submissionId: created.id });
    }

    await this.audit.log({
      actorId: actor.sub ?? actor.id,
      action: 'SUBMISSION_CREATED',
      entityType: 'Submission',
      entityId: created.id,
      newValues: { version: created.version, reviewStatus },
    });
    return created;
  }

  async review(id: string, dto: ReviewSubmissionDto, actor: any) {
    if (actor.role !== 'PNC') throw new ForbiddenException();
    const submission = await this.repo.findById(id);
    const status = dto.action === 'APPROVE' ? 'APPROVED' : 'REVISION_REQUESTED';
    const updated = await this.repo.updateReviewStatus(id, status, actor.sub ?? actor.id, dto.notes);

    if (dto.action === 'APPROVE') {
      await this.employeeTasksRepo.confirmTask(submission.employeeTaskId);
      this.events.emit('task.approved', {
        employeeProfileId: submission.employeeTask.employeeProfileId,
        taskId: submission.employeeTask.taskId,
        submissionId: id,
      });
      await this.journeyService.checkAndAdvanceStage(submission.employeeTask.employeeProfileId);
    } else {
      await this.employeeTasksRepo.markRevisionRequested(submission.employeeTaskId);
      this.events.emit('task.revision_requested', {
        employeeProfileId: submission.employeeTask.employeeProfileId,
        taskId: submission.employeeTask.taskId,
        submissionId: id,
      });
    }

    await this.audit.log({
      actorId: actor.sub ?? actor.id,
      action: 'SUBMISSION_REVIEWED',
      entityType: 'Submission',
      entityId: id,
      newValues: { reviewStatus: status },
    });
    return updated;
  }

  async getUploadUrl(fileType: string, actor: any) {
    const allowed = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'mp4'];
    if (!allowed.includes(fileType)) throw new BadRequestException('Invalid file type');
    const key = `uploads/${actor.sub ?? actor.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileType}`;
    const uploadUrl = await generatePresignedPutUrl(key, 'application/octet-stream', 300);
    return { uploadUrl, fileUrl: getPublicUrl(key) };
  }
}
