import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtUser, UsersService } from './users.service';

@Controller('api/v1/users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: JwtUser) {
    const userId = user.sub ?? user.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.usersService.getMe(userId);
  }

  @Get()
  @Roles('PNC')
  @UseGuards(RolesGuard)
  getAll(
    @Query('role') role?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.usersService.getAll({
      role,
      page: Number(page),
      limit: Number(limit),
    });
  }

  @Post()
  @Roles('PNC')
  @UseGuards(RolesGuard)
  create(@Body() dto: CreateUserDto, @CurrentUser() actor: JwtUser) {
    return this.usersService.create(dto, actor);
  }

  @Patch(':id')
  @Roles('PNC')
  @UseGuards(RolesGuard)
  update(@Param('id') id: string, @Body() dto: UpdateUserDto, @CurrentUser() actor: JwtUser) {
    return this.usersService.update(id, dto, actor);
  }

  @Delete(':id')
  @Roles('PNC')
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.OK)
  deactivate(@Param('id') id: string, @CurrentUser() actor: JwtUser) {
    return this.usersService.deactivate(id, actor);
  }
}
