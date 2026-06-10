import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import * as crypto from 'crypto';
import { AuthRepository } from './auth.repository';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private authRepository: AuthRepository,
  ) {}

  generateTokens(user: { id: string; role: string; email: string }) {
    const accessToken = this.jwtService.sign(
      { sub: user.id, role: user.role, email: user.email },
      { secret: this.configService.get('JWT_SECRET'), expiresIn: '15m' },
    );

    const refreshTtl = user.role === 'PNC' ? '12h' : '8h';
    const refreshToken = this.jwtService.sign(
      { sub: user.id, jti: crypto.randomUUID() },
      { secret: this.configService.get('JWT_REFRESH_SECRET'), expiresIn: refreshTtl },
    );

    return { accessToken, refreshToken };
  }

  setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const isProd = this.configService.get('NODE_ENV') === 'production';
    const accessDecoded = this.jwtService.decode(accessToken) as { exp: number };
    const refreshDecoded = this.jwtService.decode(refreshToken) as { exp: number };

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'strict',
      maxAge: (accessDecoded.exp - Math.floor(Date.now() / 1000)) * 1000,
    });
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'strict',
      maxAge: (refreshDecoded.exp - Math.floor(Date.now() / 1000)) * 1000,
    });
  }

  clearAuthCookies(res: Response) {
    res.cookie('access_token', '', { maxAge: 0, httpOnly: true });
    res.cookie('refresh_token', '', { maxAge: 0, httpOnly: true });
  }

  async requestMagicLink(personalEmail: string) {
    const user = await this.authRepository.findUserByPersonalEmail(personalEmail);
    if (user) {
      const token = crypto.randomBytes(64).toString('hex');
      const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);
      await this.authRepository.storeMagicLinkToken(user.id, token, expiresAt);
      // Email enqueued via BullMQ in B10 (NotificationsModule handles 'employee.created' event)
    }
    return { message: 'If this email is registered, you will receive a link.' };
  }

  async verifyMagicLink(token: string) {
    const record = await this.authRepository.findMagicLinkToken(token);
    if (!record) throw new UnauthorizedException('Invalid or expired link.');
    if (record.expiresAt < new Date()) {
      throw new UnauthorizedException('This link has expired. Request a new one.');
    }
    await this.authRepository.consumeMagicLinkToken(record.id);
    return record.user;
  }

  async refreshTokens(userId: string, _refreshToken: string) {
    const user = await this.authRepository.findUserById(userId);
    if (!user) throw new UnauthorizedException();
    return this.generateTokens(user);
  }
}
