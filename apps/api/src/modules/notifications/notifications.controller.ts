import { Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';

@Controller('api/v1/notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private s:NotificationsService){}
  @Get() get(@Query('page') page='1', @Query('limit') limit='20', @CurrentUser() actor:any){ return this.s.getNotifications(actor.sub??actor.id, Number(page), Number(limit)); }
  @Patch(':id/read') read(@Param('id') id:string, @CurrentUser() actor:any){ return this.s.markRead(id,actor); }
  @Patch('read-all') readAll(@CurrentUser() actor:any){ return this.s.markAllRead(actor); }
}
