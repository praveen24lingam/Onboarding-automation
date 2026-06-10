import { BadRequestException, Injectable, ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditService } from '../audit/audit.service';
import { JourneyService } from '../journey/journey.service';
import { ApprovalGatesRepository } from './approval-gates.repository';

@Injectable()
export class ApprovalGatesService {
  constructor(private repo: ApprovalGatesRepository, private audit: AuditService, private events: EventEmitter2, private journey: JourneyService) {}
  getGatesForEmployee(employeeProfileId:string, actor:any){ const journey = this.journey.getJourney(employeeProfileId); return this.repo.findAllForEmployee(employeeProfileId); }
  async reviewGate(id:string, dto:any, actor:any){ if(actor.role!=='PNC') throw new ForbiddenException(); const gate=await this.repo.findById(id); if(gate.status!=='PENDING') throw new BadRequestException('Gate already reviewed'); const updated=await this.repo.updateGate(id,dto.status,actor.sub??actor.id,dto.notes); if(dto.status==='APPROVED') this.events.emit('check_advancement',{employeeProfileId:gate.employeeProfileId}); if(dto.status==='REJECTED') await this.journey.manualBlock(gate.employeeProfileId,'Gate rejected',actor); this.events.emit('gate.reviewed',{employeeProfileId:gate.employeeProfileId, gateType:gate.gateType, status:dto.status}); await this.audit.log({actorId:actor.sub??actor.id, action:'APPROVAL_GATE_REVIEWED', entityType:'ApprovalGate', entityId:id, newValues:{status:dto.status}}); return updated; }
  createGateForEmployee(employeeProfileId:string, gateType:string){ return this.repo.createGate(employeeProfileId, gateType); }
}
