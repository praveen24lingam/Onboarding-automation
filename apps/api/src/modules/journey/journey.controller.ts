import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdvanceStageDto } from './dto/advance-stage.dto';
import { JourneyService } from './journey.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('api/v1/journey')
@UseGuards(JwtAuthGuard)
export class JourneyController {
  constructor(private journeyService: JourneyService) {}

  @Get(':employeeProfileId')
  getJourney(@Param('employeeProfileId') employeeProfileId: string) {
    return this.journeyService.getJourney(employeeProfileId);
  }

  @Post(':employeeProfileId/advance')
  @Roles('PNC')
  @UseGuards(RolesGuard)
  advance(@Param('employeeProfileId') employeeProfileId: string, @Body() dto: AdvanceStageDto, @CurrentUser() actor: any) {
    return this.journeyService.manualAdvanceStage(employeeProfileId, dto.reason, actor);
  }

  @Post(':employeeProfileId/block')
  @Roles('PNC')
  @UseGuards(RolesGuard)
  block(@Param('employeeProfileId') employeeProfileId: string, @Body() dto: AdvanceStageDto, @CurrentUser() actor: any) {
    return this.journeyService.manualBlock(employeeProfileId, dto.reason, actor);
  }
}
