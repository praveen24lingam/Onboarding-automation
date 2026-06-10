import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdatePersonalDetailsDto } from './dto/update-personal-details.dto';
import { EmployeesService, JwtUser } from './employees.service';

@Controller('api/v1/employees')
@UseGuards(JwtAuthGuard)
export class EmployeesController {
  constructor(private employeesService: EmployeesService) {}

  @Get()
  getAll(
    @Query('stage') stage?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
    @CurrentUser() actor?: JwtUser,
  ) {
    return this.employeesService.getAll({ stage, status, page: Number(page), limit: Number(limit), search }, actor!);
  }

  @Get('me')
  getMe(@CurrentUser() actor: JwtUser) {
    return this.employeesService.getMe(actor);
  }

  @Get(':id')
  getById(@Param('id') id: string, @CurrentUser() actor: JwtUser) {
    return this.employeesService.getById(id, actor);
  }

  @Post()
  @Roles('PNC')
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateEmployeeDto, @CurrentUser() actor: JwtUser) {
    return this.employeesService.create(dto, actor);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto | UpdatePersonalDetailsDto,
    @CurrentUser() actor: JwtUser,
  ) {
    return this.employeesService.updateProfile(id, dto, actor);
  }

  @Patch(':id/assign')
  @Roles('PNC')
  @UseGuards(RolesGuard)
  assign(@Param('id') id: string, @Body() dto: { managerId?: string; buddyId?: string }, @CurrentUser() actor: JwtUser) {
    return this.employeesService.assignManagers(id, dto, actor);
  }

  @Delete(':id')
  @Roles('PNC')
  @UseGuards(RolesGuard)
  deactivate(@Param('id') id: string, @CurrentUser() actor: JwtUser) {
    return this.employeesService.deactivate(id, actor);
  }
}
