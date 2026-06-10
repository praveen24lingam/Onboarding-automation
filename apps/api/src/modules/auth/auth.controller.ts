import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { MagicLinkRequestDto } from './dto/magic-link-request.dto';
import { MagicLinkVerifyDto } from './dto/magic-link-verify.dto';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin() {
    // Redirects to Google consent page via passport
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(
    @CurrentUser() user: { id: string; role: string; email: string },
    @Res() res: Response,
  ) {
    const tokens = this.authService.generateTokens(user);
    this.authService.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

    const frontendUrl = this.configService.get('FRONTEND_URL');
    const rolePathMap: Record<string, string> = {
      PNC: '/pnc/dashboard',
      MANAGER: '/manager/dashboard',
      BUDDY: '/buddy/dashboard',
      EMPLOYEE: '/employee/dashboard',
    };
    return res.redirect(`${frontendUrl}${rolePathMap[user.role] ?? '/'}`);
  }

  @Post('magic-link/request')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async requestMagicLink(@Body() dto: MagicLinkRequestDto) {
    return this.authService.requestMagicLink(dto.personal_email);
  }

  @Get('magic-link/verify')
  async verifyMagicLink(@Query() query: MagicLinkVerifyDto, @Res() res: Response) {
    const frontendUrl = this.configService.get('FRONTEND_URL');
    try {
      const user = await this.authService.verifyMagicLink(query.token);
      const tokens = this.authService.generateTokens(user);
      this.authService.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
      return res.redirect(`${frontendUrl}/employee/dashboard`);
    } catch {
      return res.redirect(`${frontendUrl}/login?error=invalid_link`);
    }
  }

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @HttpCode(HttpStatus.OK)
  async refresh(
    @CurrentUser() user: { id: string; role: string; email: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = (res.req?.cookies?.refresh_token ?? '') as string;
    const tokens = await this.authService.refreshTokens(user.id, refreshToken);
    this.authService.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { success: true, data: { message: 'Tokens refreshed' } };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    this.authService.clearAuthCookies(res);
    return { success: true, data: { message: 'Logged out' } };
  }
}
