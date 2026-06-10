import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { EmployeeTasksService } from './employee-tasks.service';

@Controller('api/v1/employee-tasks')
@UseGuards(JwtAuthGuard)
export class EmployeeTasksController {
  constructor(private employeeTasksService: EmployeeTasksService) {}

  @Get(':employeeProfileId')
  getTasks(@Param('employeeProfileId') employeeProfileId: string, @CurrentUser() actor: any) {
    return this.employeeTasksService.getTasksForEmployee(employeeProfileId, actor);
  }

  @Get(':employeeProfileId/:taskId')
  getTask(@Param('employeeProfileId') employeeProfileId: string, @Param('taskId') taskId: string, @CurrentUser() actor: any) {
    return this.employeeTasksService.getTaskDetail(employeeProfileId, taskId, actor);
  }

  @Patch(':employeeProfileId/:taskId/confirm')
  confirm(@Param('employeeProfileId') employeeProfileId: string, @Param('taskId') taskId: string, @CurrentUser() actor: any) {
    return this.employeeTasksService.confirmTask(employeeProfileId, taskId, actor);
  }
}
