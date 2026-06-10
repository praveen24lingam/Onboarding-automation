import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
@Injectable()
export class ApprovalGatesRepository{
 constructor(private prisma:PrismaService){}
 findAllForEmployee(employeeProfileId:string){ return this.prisma.approvalGate.findMany({where:{employeeProfileId}}); }
 findById(id:string){ return this.prisma.approvalGate.findFirst({where:{id}}).then(g=>{if(!g) throw new NotFoundException('Gate not found'); return g;}); }
 createGate(employeeProfileId:string, gateType:string){ return this.prisma.approvalGate.upsert({where:{employeeProfileId_gateType:{employeeProfileId,gateType} as any},create:{employeeProfileId,gateType,status:'PENDING'},update:{}} as any); }
 updateGate(id:string,status:string,reviewedBy:string,notes?:string){ return this.prisma.approvalGate.update({where:{id},data:{status,reviewedBy,reviewedAt:new Date(),notes}}); }
}
