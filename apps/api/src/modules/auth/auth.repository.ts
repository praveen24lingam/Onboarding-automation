import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class AuthRepository {
  constructor(private prisma: PrismaService) {}

  async findUserByEmail(email: string) {
    return this.prisma.user.findFirst({ where: { email, deletedAt: null } });
  }

  async findUserByPersonalEmail(personalEmail: string) {
    const details = await this.prisma.employeePersonalDetails.findFirst({
      where: { personalEmail },
      include: { employeeProfile: { include: { user: true } } },
    });
    return details?.employeeProfile?.user ?? null;
  }

  async storeMagicLinkToken(userId: string, token: string, expiresAt: Date) {
    return this.prisma.magicLinkToken.create({
      data: { userId, token, expiresAt },
    });
  }

  async findMagicLinkToken(token: string) {
    return this.prisma.magicLinkToken.findFirst({
      where: { token, consumedAt: null },
      include: { user: true },
    });
  }

  async consumeMagicLinkToken(id: string) {
    return this.prisma.magicLinkToken.update({
      where: { id },
      data: { consumedAt: new Date() },
    });
  }

  async findUserById(id: string) {
    return this.prisma.user.findFirst({ where: { id, deletedAt: null } });
  }
}
