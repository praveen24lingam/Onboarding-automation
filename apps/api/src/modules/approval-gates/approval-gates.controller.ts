import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ApprovalGatesService } from './approval-gates.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('api/v1/approval-gates')
@UseGuards(JwtAuthGuard)
export class ApprovalGatesController {
  constructor(private s:ApprovalGatesService){}
  @Get(':employeeProfileId')
  get(@Param('employeeProfileId') id:string, @CurrentUser() actor:any){ return this.s.getGatesForEmployee(id,actor); }
  @Patch(':id')
  @Roles('PNC')
  @UseGuards(RolesGuard)
  review(@Param('id') id:string, @Body() dto:any, @CurrentUser() actor:any){ return this.s.reviewGate(id,dto,actor); }
}
