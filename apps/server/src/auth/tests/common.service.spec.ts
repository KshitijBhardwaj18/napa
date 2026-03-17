import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { CommonAuthService } from '../services/common.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { JwtService } from '@nestjs/jwt';
import { AuthenticationMethod } from '@repo/db';
import { VerifyMFADto } from '../dto/auth.dto';
import * as configModule from 'src/common/config';
import * as stringUtils from 'src/common/utils/string';

// Mock config
jest.mock('src/common/config', () => ({
  config: {
    environment: 'development',
    jwt: {
      secret: 'test-secret',
      expiresIn: '1h',
    },
  },
}));

// Mock utilities
jest.mock('src/common/utils/string', () => ({
  generateRandomNumber: jest.fn(() => '123456'),
}));

// Mock email template
jest.mock('src/mail/templates', () => ({
  otpEmailTemplate: jest.fn(
    ({ otp, validity }: { otp: string; validity: number }) => `<html>OTP: ${otp}, Valid: ${validity}min</html>`
  ),
}));

describe('CommonService', () => {
  let service: CommonAuthService;
  let prismaService: jest.Mocked<PrismaService>;
  let mailService: jest.Mocked<MailService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockPrismaService = {
    $transaction: jest.fn(),
    otp: {
      findFirst: jest.fn(),
      updateMany: jest.fn(),
      create: jest.fn(),
    },
    user: {
      findFirst: jest.fn(),
    },
    userAuth: {
      update: jest.fn(),
    },
  };

  const mockMailService = {
    sendMail: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommonAuthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<CommonAuthService>(CommonAuthService);
    prismaService = module.get(PrismaService);
    mailService = module.get(MailService);
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect(service).toBeInstanceOf(CommonAuthService);
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).mailService).toBe(mockMailService);
    expect((service as any).jwtService).toBe(mockJwtService);
  });

  describe('generateOtp', () => {
    it('should generate OTP for email in development environment (no email sent)', async () => {
      const mockTx = {
        otp: {
          updateMany: jest.fn().mockResolvedValue({ count: 2 }),
          create: jest.fn().mockResolvedValue({ id: 'otp-id', otp: '123456' }),
        },
      };

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      await service.generateOtp({
        email: 'test@example.com',
        method: AuthenticationMethod.EMAIL,
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockTx.otp.updateMany).toHaveBeenCalledWith({
        where: {
          email: 'test@example.com',
          phone: undefined,
          expiresAt: { gt: expect.any(Date) },
        },
        data: { expiresAt: expect.any(Date) },
      });
      expect(mockTx.otp.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          phone: undefined,
          otp: '123456',
          expiresAt: expect.any(Date),
          method: AuthenticationMethod.EMAIL,
        },
      });
      expect(mockMailService.sendMail).not.toHaveBeenCalled();
    });

    it('should generate OTP for email in production environment and send email', async () => {
      const generateRandomNumberSpy = jest.spyOn(stringUtils, 'generateRandomNumber');
      generateRandomNumberSpy.mockReturnValueOnce('654321');

      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          otp: {
            updateMany: jest.fn().mockResolvedValue({ count: 2 }),
            create: jest.fn().mockResolvedValue({ id: 'otp-id' }),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);
      mockMailService.sendMail.mockResolvedValue(true);

      // Temporarily override config for this test
      const originalEnvironment = configModule.config.environment;
      configModule.config.environment = 'production';

      await service.generateOtp({
        email: 'test@example.com',
        method: AuthenticationMethod.EMAIL,
      });

      // Restore config
      configModule.config.environment = originalEnvironment;
      generateRandomNumberSpy.mockRestore();

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(mockMailService.sendMail).toHaveBeenCalledWith({
        to: 'test@example.com',
        subject: 'Sentinel - OTP Verification',
        html: expect.stringContaining('654321'),
      });
    });

    it('should generate OTP for phone', async () => {
      const mockTx = {
        otp: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          create: jest.fn().mockResolvedValue({ id: 'otp-id' }),
        },
      };

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      await service.generateOtp({
        phone: '+1234567890',
        method: AuthenticationMethod.TEXT,
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockTx.otp.updateMany).toHaveBeenCalledWith({
        where: {
          email: undefined,
          phone: '+1234567890',
          expiresAt: { gt: expect.any(Date) },
        },
        data: { expiresAt: expect.any(Date) },
      });
      expect(mockTx.otp.create).toHaveBeenCalledWith({
        data: {
          email: undefined,
          phone: '+1234567890',
          otp: '123456',
          expiresAt: expect.any(Date),
          method: AuthenticationMethod.TEXT,
        },
      });
      expect(mockMailService.sendMail).not.toHaveBeenCalled();
    });

    it('should generate OTP for both email and phone', async () => {
      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          otp: {
            updateMany: jest.fn().mockResolvedValue({ count: 0 }),
            create: jest.fn().mockResolvedValue({ id: 'otp-id' }),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);

      await service.generateOtp({
        email: 'test@example.com',
        phone: '+1234567890',
        method: AuthenticationMethod.EMAIL,
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
    });

    it('should not send email for TEXT method even in production', async () => {
      const originalEnvironment = configModule.config.environment;
      configModule.config.environment = 'production';

      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          otp: {
            updateMany: jest.fn().mockResolvedValue({ count: 0 }),
            create: jest.fn().mockResolvedValue({ id: 'otp-id' }),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);

      await service.generateOtp({
        phone: '+1234567890',
        method: AuthenticationMethod.TEXT,
      });

      configModule.config.environment = originalEnvironment;

      expect(mockMailService.sendMail).not.toHaveBeenCalled();
    });

    it('should not send email when email is missing', async () => {
      const originalEnvironment = configModule.config.environment;
      configModule.config.environment = 'production';

      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          otp: {
            updateMany: jest.fn().mockResolvedValue({ count: 0 }),
            create: jest.fn().mockResolvedValue({ id: 'otp-id' }),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);

      await service.generateOtp({
        method: AuthenticationMethod.EMAIL,
      });

      configModule.config.environment = originalEnvironment;

      expect(mockMailService.sendMail).not.toHaveBeenCalled();
    });
  });

  describe('verifyOtp', () => {
    it('should verify valid OTP', async () => {
      const mockOtp = {
        id: 'otp-id',
        email: 'test@example.com',
        phone: null,
        otp: '123456',
        method: AuthenticationMethod.EMAIL,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.otp.findFirst.mockResolvedValue(mockOtp);

      const result = await service.verifyOtp({
        email: 'test@example.com',
        otp: '123456',
        method: AuthenticationMethod.EMAIL,
      });

      expect(mockPrismaService.otp.findFirst).toHaveBeenCalledWith({
        where: {
          email: 'test@example.com',
          phone: undefined,
          otp: '123456',
          method: AuthenticationMethod.EMAIL,
          expiresAt: { gt: expect.any(Date) },
        },
      });
      expect(result).toEqual(mockOtp);
    });

    it('should verify valid OTP for phone', async () => {
      const mockOtp = {
        id: 'otp-id',
        email: null,
        phone: '+1234567890',
        otp: '123456',
        method: AuthenticationMethod.TEXT,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.otp.findFirst.mockResolvedValue(mockOtp);

      const result = await service.verifyOtp({
        phone: '+1234567890',
        otp: '123456',
        method: AuthenticationMethod.TEXT,
      });

      expect(mockPrismaService.otp.findFirst).toHaveBeenCalledWith({
        where: {
          email: undefined,
          phone: '+1234567890',
          otp: '123456',
          method: AuthenticationMethod.TEXT,
          expiresAt: { gt: expect.any(Date) },
        },
      });
      expect(result).toEqual(mockOtp);
    });

    it('should throw UnauthorizedException for invalid OTP', async () => {
      mockPrismaService.otp.findFirst.mockResolvedValue(null);

      await expect(
        service.verifyOtp({
          email: 'test@example.com',
          otp: 'invalid',
          method: AuthenticationMethod.EMAIL,
        })
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for expired OTP', async () => {
      const expiredOtp = {
        id: 'otp-id',
        email: 'test@example.com',
        phone: null,
        otp: '123456',
        method: AuthenticationMethod.EMAIL,
        expiresAt: new Date(Date.now() - 1000), // Expired
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.otp.findFirst.mockResolvedValue(expiredOtp);

      await expect(
        service.verifyOtp({
          email: 'test@example.com',
          otp: '123456',
          method: AuthenticationMethod.EMAIL,
        })
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('verifyMFA', () => {
    const mockUser = {
      id: 'user-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '+1234567890',
      createdAt: new Date(),
      updatedAt: new Date(),
      userAuth: {
        id: 'auth-id',
        userId: 'user-id',
        role: 'PRIMARY',
        passwordHash: 'hash',
        twoFactorEnabled: false,
        twoFactorMethod: null,
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };

    it('should verify MFA with TEXT method successfully', async () => {
      const verifyMFADto: VerifyMFADto = {
        code: '123456',
        method: AuthenticationMethod.TEXT,
        email: 'test@example.com',
      };

      mockPrismaService.user.findFirst.mockResolvedValue(mockUser);
      mockPrismaService.otp.findFirst.mockResolvedValue({
        id: 'otp-id',
        email: null,
        phone: '+1234567890',
        otp: '123456',
        method: AuthenticationMethod.TEXT,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockPrismaService.userAuth.update.mockResolvedValue({
        ...mockUser.userAuth,
        twoFactorEnabled: true,
        twoFactorMethod: AuthenticationMethod.TEXT,
        isVerified: true,
      });
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyMFA(verifyMFADto);

      expect(mockPrismaService.user.findFirst).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        include: { userAuth: true },
      });
      expect(mockPrismaService.otp.findFirst).toHaveBeenCalledWith({
        where: {
          email: undefined,
          phone: '+1234567890',
          otp: '123456',
          method: AuthenticationMethod.TEXT,
          expiresAt: { gt: expect.any(Date) },
        },
      });
      expect(mockPrismaService.userAuth.update).toHaveBeenCalledWith({
        where: { id: 'auth-id' },
        data: {
          twoFactorEnabled: true,
          twoFactorMethod: AuthenticationMethod.TEXT,
          isVerified: true,
        },
      });
      expect(mockJwtService.signAsync).toHaveBeenCalledWith(
        {
          sub: 'user-id',
          id: 'user-id',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '+1234567890',
        },
        {
          secret: 'test-secret',
          expiresIn: '1h',
        }
      );
      expect(result).toEqual({
        message: 'MFA verified successfully',
        token: 'jwt-token',
      });
    });

    it('should verify MFA with EMAIL method successfully', async () => {
      const verifyMFADto: VerifyMFADto = {
        code: '123456',
        method: AuthenticationMethod.EMAIL,
        email: 'test@example.com',
      };

      mockPrismaService.user.findFirst.mockResolvedValue(mockUser);
      mockPrismaService.otp.findFirst.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
        phone: null,
        otp: '123456',
        method: AuthenticationMethod.EMAIL,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockPrismaService.userAuth.update.mockResolvedValue({
        ...mockUser.userAuth,
        twoFactorEnabled: true,
        twoFactorMethod: AuthenticationMethod.EMAIL,
        isVerified: true,
      });
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyMFA(verifyMFADto);

      expect(mockPrismaService.otp.findFirst).toHaveBeenCalledWith({
        where: {
          email: 'test@example.com',
          phone: undefined,
          otp: '123456',
          method: AuthenticationMethod.EMAIL,
          expiresAt: { gt: expect.any(Date) },
        },
      });
      expect(result).toEqual({
        message: 'MFA verified successfully',
        token: 'jwt-token',
      });
    });

    it('should throw UnauthorizedException when user is not found', async () => {
      const verifyMFADto: VerifyMFADto = {
        code: '123456',
        method: AuthenticationMethod.TEXT,
        email: 'notfound@example.com',
      };

      mockPrismaService.user.findFirst.mockResolvedValue(null);

      await expect(service.verifyMFA(verifyMFADto)).rejects.toThrow(UnauthorizedException);
      await expect(service.verifyMFA(verifyMFADto)).rejects.toThrow('User not found');
    });

    it('should throw BadRequestException when user does not have phone number for TEXT method', async () => {
      const verifyMFADto: VerifyMFADto = {
        code: '123456',
        method: AuthenticationMethod.TEXT,
        email: 'test@example.com',
      };

      const userWithoutPhone = {
        ...mockUser,
        phoneNumber: null,
      };

      mockPrismaService.user.findFirst.mockResolvedValue(userWithoutPhone);

      await expect(service.verifyMFA(verifyMFADto)).rejects.toThrow(BadRequestException);
      await expect(service.verifyMFA(verifyMFADto)).rejects.toThrow('User does not have a phone number');
    });

    it('should throw UnauthorizedException when OTP verification fails', async () => {
      const verifyMFADto: VerifyMFADto = {
        code: 'invalid',
        method: AuthenticationMethod.TEXT,
        email: 'test@example.com',
      };

      mockPrismaService.user.findFirst.mockResolvedValue(mockUser);
      mockPrismaService.otp.findFirst.mockResolvedValue(null);

      await expect(service.verifyMFA(verifyMFADto)).rejects.toThrow(UnauthorizedException);
    });

    it('should handle user without userAuth gracefully', async () => {
      const verifyMFADto: VerifyMFADto = {
        code: '123456',
        method: AuthenticationMethod.TEXT,
        email: 'test@example.com',
      };

      const userWithoutAuth = {
        ...mockUser,
        userAuth: null,
      };

      mockPrismaService.user.findFirst.mockResolvedValue(userWithoutAuth);
      mockPrismaService.otp.findFirst.mockResolvedValue({
        id: 'otp-id',
        email: null,
        phone: '+1234567890',
        otp: '123456',
        method: AuthenticationMethod.TEXT,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // The update will fail because userAuth.id is undefined
      mockPrismaService.userAuth.update.mockRejectedValue(new Error('Record to update not found'));

      await expect(service.verifyMFA(verifyMFADto)).rejects.toThrow();
    });
  });
});
