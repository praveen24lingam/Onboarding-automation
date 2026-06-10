import { Injectable } from '@nestjs/common';
import { AuditRepository } from './audit.repository';

@Injectable()
export class AuditService {
  constructor(private auditRepository: AuditRepository) {}

  log(data: { actorId?: string; action: string; entityType: string; entityId: string; oldValues?: any; newValues?: any; reason?: string }) {
    return this.auditRepository.log(data);
  }

  getAll(filters: any) {
    return this.auditRepository.findAll(filters);
  }
}
