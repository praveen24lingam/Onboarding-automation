import { Injectable, ForbiddenException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../common/prisma/prisma.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID') ?? '',
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET') ?? '',
      callbackURL: `${configService.get<string>('API_URL', 'http://localhost:3001')}/api/v1/auth/google/callback`,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ) {
    const email = profile.emails?.[0]?.value;
    if (!email) {
      return done(new ForbiddenException('Your account is not registered. Contact P&C.'), false);
    }

    const user = await this.prisma.user.findFirst({ where: { email } });

    // Same error shape for both cases — never reveal difference.
    if (!user) {
      return done(new ForbiddenException('Your account is not registered. Contact P&C.'), false);
    }

    if (user.deletedAt) {
      return done(new ForbiddenException('Your account has been deactivated.'), false);
    }

    return done(null, user);
  }
}
