import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SubmissionsService } from './submissions.service';

@Controller('api/v1/submissions')
@UseGuards(JwtAuthGuard)
export class SubmissionsController {
  constructor(private s:SubmissionsService){}
  @Get() @Roles('PNC') @UseGuards(RolesGuard) getAll(@Query('page') page='1', @Query('limit') limit='20', @CurrentUser() actor:any){ return this.s.getPendingReview(Number(page),Number(limit),actor); }
  @Get('upload-url') getUploadUrl(@Query('fileType') fileType:string, @CurrentUser() actor:any){ return this.s.getUploadUrl(fileType,actor); }
  @Get(':id') getById(@Param('id') id:string, @CurrentUser() actor:any){ return this.s.getById(id,actor); }
  @Post(':employeeTaskId') submit(@Param('employeeTaskId') employeeTaskId:string, @Body() dto:any, @CurrentUser() actor:any){ return this.s.submit(employeeTaskId,dto,actor); }
  @Patch(':id/review') @Roles('PNC') @UseGuards(RolesGuard) review(@Param('id') id:string, @Body() dto:any, @CurrentUser() actor:any){ return this.s.review(id,dto,actor); }
}
