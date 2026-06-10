import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';

const mockAuthRepository = {
  findUserByPersonalEmail: jest.fn(),
  storeMagicLinkToken: jest.fn(),
  findMagicLinkToken: jest.fn(),
  consumeMagicLinkToken: jest.fn(),
  findUserById: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn(),
  decode: jest.fn(),
};

const mockConfigService = {
  get: jest.fn((key: string) => {
    const config: Record<string, string> = {
      JWT_SECRET: 'test-secret',
      JWT_REFRESH_SECRET: 'test-refresh-secret',
      NODE_ENV: 'test',
    };
    return config[key];
  }),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: AuthRepository, useValue: mockAuthRepository },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('requestMagicLink', () => {
    it('returns success message and stores token when email is registered', async () => {
      const user = { id: 'user-1', role: 'EMPLOYEE', email: 'work@test.com' };
      mockAuthRepository.findUserByPersonalEmail.mockResolvedValue(user);
      mockAuthRepository.storeMagicLinkToken.mockResolvedValue({});

      const result = await service.requestMagicLink('personal@test.com');

      expect(result.message).toContain('If this email is registered');
      expect(mockAuthRepository.storeMagicLinkToken).toHaveBeenCalledWith(
        'user-1',
        expect.any(String),
        expect.any(Date),
      );
    });

    it('returns same success message when email is NOT registered (no info leak)', async () => {
      mockAuthRepository.findUserByPersonalEmail.mockResolvedValue(null);

      const result = await service.requestMagicLink('unknown@test.com');

      expect(result.message).toContain('If this email is registered');
      expect(mockAuthRepository.storeMagicLinkToken).not.toHaveBeenCalled();
    });
  });

  describe('verifyMagicLink', () => {
    it('marks token consumed and returns user on valid token', async () => {
      const futureDate = new Date(Date.now() + 72 * 60 * 60 * 1000);
      const user = { id: 'user-1', role: 'EMPLOYEE', email: 'test@test.com' };
      mockAuthRepository.findMagicLinkToken.mockResolvedValue({
        id: 'token-1',
        expiresAt: futureDate,
        user,
      });
      mockAuthRepository.consumeMagicLinkToken.mockResolvedValue({});

      const result = await service.verifyMagicLink('a'.repeat(128));

      expect(mockAuthRepository.consumeMagicLinkToken).toHaveBeenCalledWith('token-1');
      expect(result).toEqual(user);
    });

    it('throws UnauthorizedException for expired token', async () => {
      const pastDate = new Date(Date.now() - 1000);
      mockAuthRepository.findMagicLinkToken.mockResolvedValue({
        id: 'token-1',
        expiresAt: pastDate,
        user: {},
      });

      await expect(service.verifyMagicLink('a'.repeat(128))).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('throws UnauthorizedException for non-existent token', async () => {
      mockAuthRepository.findMagicLinkToken.mockResolvedValue(null);

      await expect(service.verifyMagicLink('bad-token')).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException for already consumed token (not returned by repo)', async () => {
      mockAuthRepository.findMagicLinkToken.mockResolvedValue(null);

      await expect(service.verifyMagicLink('consumed-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('generateTokens', () => {
    it('uses 8h refresh TTL for EMPLOYEE role', () => {
      mockJwtService.sign.mockReturnValue('mock-token');
      service.generateTokens({ id: '1', role: 'EMPLOYEE', email: 'e@test.com' });

      const refreshCall = mockJwtService.sign.mock.calls[1];
      expect(refreshCall[1].expiresIn).toBe('8h');
    });

    it('uses 12h refresh TTL for PNC role', () => {
      mockJwtService.sign.mockReturnValue('mock-token');
      service.generateTokens({ id: '1', role: 'PNC', email: 'p@test.com' });

      const refreshCall = mockJwtService.sign.mock.calls[1];
      expect(refreshCall[1].expiresIn).toBe('12h');
    });

    it('uses 8h refresh TTL for MANAGER role', () => {
      mockJwtService.sign.mockReturnValue('mock-token');
      service.generateTokens({ id: '1', role: 'MANAGER', email: 'm@test.com' });

      const refreshCall = mockJwtService.sign.mock.calls[1];
      expect(refreshCall[1].expiresIn).toBe('8h');
    });

    it('uses 8h refresh TTL for BUDDY role', () => {
      mockJwtService.sign.mockReturnValue('mock-token');
      service.generateTokens({ id: '1', role: 'BUDDY', email: 'b@test.com' });

      const refreshCall = mockJwtService.sign.mock.calls[1];
      expect(refreshCall[1].expiresIn).toBe('8h');
    });
  });

  describe('clearAuthCookies', () => {
    it('clears both cookies', () => {
      const mockRes = { cookie: jest.fn() } as any;
      service.clearAuthCookies(mockRes);

      expect(mockRes.cookie).toHaveBeenCalledWith('access_token', '', expect.objectContaining({ maxAge: 0 }));
      expect(mockRes.cookie).toHaveBeenCalledWith('refresh_token', '', expect.objectContaining({ maxAge: 0 }));
    });
  });
});
