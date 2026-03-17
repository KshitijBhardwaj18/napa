import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { PasswordService } from '../services/password.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { ResetPasswordEmailDto, ResetPasswordDto } from '../dto/auth.dto';
import * as bcrypt from 'bcrypt';

// Mock config
jest.mock('src/common/config', () => ({
  config: {
    urls: {
      frontend: 'http://localhost:3000',
    },
  },
}));

// Mock utilities
jest.mock('src/common/utils/string', () => ({
  randomId: jest.fn(() => 'random-token-12345'),
}));

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
}));

// Mock email template
jest.mock('src/mail/templates/reset-password', () => ({
  resetPasswordEmailTemplate: jest.fn(
    ({ name, resetLink }: { name: string; resetLink: string }) => `<html>Reset for ${name}: ${resetLink}</html>`
  ),
}));

describe('PasswordService', () => {
  let service: PasswordService;
  let prismaService: jest.Mocked<PrismaService>;
  let mailService: jest.Mocked<MailService>;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
    },
    userAuth: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockMailService = {
    sendMail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PasswordService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
      ],
    }).compile();

    service = module.get<PasswordService>(PasswordService);
    prismaService = module.get(PrismaService);
    mailService = module.get(MailService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect(service).toBeInstanceOf(PasswordService);
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).mailService).toBe(mockMailService);
  });

  describe('sendResetPasswordEmail', () => {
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
        passwordHash: 'hashed-password',
        passwordResetToken: null,
        passwordResetExpiresAt: null,
        twoFactorEnabled: false,
        twoFactorMethod: null,
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };

    it('should send reset password email successfully', async () => {
      const resetPasswordEmailDto: ResetPasswordEmailDto = {
        email: 'test@example.com',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userAuth.update.mockResolvedValue({
        ...mockUser.userAuth,
        passwordResetToken: 'random-token-12345',
        passwordResetExpiresAt: expect.any(Date),
      });
      mockMailService.sendMail.mockResolvedValue(true);

      const result = await service.sendResetPasswordEmail(resetPasswordEmailDto);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com', userAuth: { isVerified: true } },
        include: { userAuth: true },
      });
      expect(mockPrismaService.userAuth.update).toHaveBeenCalledWith({
        where: { id: 'auth-id' },
        data: {
          passwordResetToken: 'random-token-12345',
          passwordResetExpiresAt: expect.any(Date),
        },
      });
      expect(mockMailService.sendMail).toHaveBeenCalledWith({
        to: 'test@example.com',
        subject: 'Reset Password',
        html: expect.stringContaining('random-token-12345'),
      });
      expect(result).toEqual({ message: 'Reset password email sent successfully' });
    });

    it('should handle user with null firstName', async () => {
      const resetPasswordEmailDto: ResetPasswordEmailDto = {
        email: 'test@example.com',
      };

      const userWithNullFirstName = {
        ...mockUser,
        firstName: null,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWithNullFirstName);
      mockPrismaService.userAuth.update.mockResolvedValue({
        ...mockUser.userAuth,
        passwordResetToken: 'random-token-12345',
        passwordResetExpiresAt: expect.any(Date),
      });
      mockMailService.sendMail.mockResolvedValue(true);

      await service.sendResetPasswordEmail(resetPasswordEmailDto);

      expect(mockMailService.sendMail).toHaveBeenCalled();
      const emailCall = mockMailService.sendMail.mock.calls[0][0];
      expect(emailCall.html).toContain('Reset for');
    });

    it('should throw BadRequestException when user is not found', async () => {
      const resetPasswordEmailDto: ResetPasswordEmailDto = {
        email: 'notfound@example.com',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.sendResetPasswordEmail(resetPasswordEmailDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when userAuth is null', async () => {
      const resetPasswordEmailDto: ResetPasswordEmailDto = {
        email: 'test@example.com',
      };

      const userWithoutAuth = {
        ...mockUser,
        userAuth: null,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutAuth);

      await expect(service.sendResetPasswordEmail(resetPasswordEmailDto)).rejects.toThrow(BadRequestException);
    });

    it('should set passwordResetExpiresAt to 30 minutes from now', async () => {
      const resetPasswordEmailDto: ResetPasswordEmailDto = {
        email: 'test@example.com',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userAuth.update.mockResolvedValue(mockUser.userAuth);
      mockMailService.sendMail.mockResolvedValue(true);

      const beforeTime = Date.now();
      await service.sendResetPasswordEmail(resetPasswordEmailDto);
      const afterTime = Date.now();

      const updateCall = mockPrismaService.userAuth.update.mock.calls[0][0];
      const expiresAt = updateCall.data.passwordResetExpiresAt;
      const expiresAtTime = expiresAt.getTime();
      const expectedMinTime = beforeTime + 30 * 60 * 1000;
      const expectedMaxTime = afterTime + 30 * 60 * 1000;

      expect(expiresAtTime).toBeGreaterThanOrEqual(expectedMinTime);
      expect(expiresAtTime).toBeLessThanOrEqual(expectedMaxTime);
    });
  });

  describe('verifyResetPasswordToken', () => {
    it('should verify valid reset password token', async () => {
      const mockUserAuth = {
        id: 'auth-id',
        userId: 'user-id',
        passwordResetToken: 'valid-token',
        passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
      };

      mockPrismaService.userAuth.findFirst.mockResolvedValue(mockUserAuth);

      const result = await service.verifyResetPasswordToken('valid-token');

      expect(mockPrismaService.userAuth.findFirst).toHaveBeenCalledWith({
        where: {
          passwordResetToken: 'valid-token',
          passwordResetExpiresAt: { gt: expect.any(Date) },
        },
      });
      expect(result).toEqual({ message: 'Reset password token verified successfully' });
    });

    it('should throw BadRequestException for invalid token', async () => {
      mockPrismaService.userAuth.findFirst.mockResolvedValue(null);

      await expect(service.verifyResetPasswordToken('invalid-token')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for expired token', async () => {
      mockPrismaService.userAuth.findFirst.mockResolvedValue(null);

      await expect(service.verifyResetPasswordToken('expired-token')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for deleted user auth', async () => {
      mockPrismaService.userAuth.findFirst.mockResolvedValue(null);

      await expect(service.verifyResetPasswordToken('token')).rejects.toThrow(BadRequestException);
    });
  });

  describe('resetPasswordByToken', () => {
    const mockUserAuth = {
      id: 'auth-id',
      userId: 'user-id',
      passwordResetToken: 'valid-token',
      passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
      passwordHash: 'old-hash',
    };

    it('should reset password successfully', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
        token: 'valid-token',
      };

      mockPrismaService.userAuth.findFirst.mockResolvedValue(mockUserAuth);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-password');

      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          userAuth: {
            update: jest.fn().mockResolvedValue({}),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);

      const result = await service.resetPasswordByToken(resetPasswordDto);

      expect(mockPrismaService.userAuth.findFirst).toHaveBeenCalledWith({
        where: {
          passwordResetToken: 'valid-token',
          passwordResetExpiresAt: { gt: expect.any(Date) },
        },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith('NewPassword123!', 10);
      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);

      const transactionCallback = mockPrismaService.$transaction.mock.calls[0][0];
      const mockTx = {
        userAuth: {
          update: jest.fn().mockResolvedValue({}),
        },
      };
      await transactionCallback(mockTx);

      expect(mockTx.userAuth.update).toHaveBeenCalledTimes(2);
      expect(mockTx.userAuth.update).toHaveBeenNthCalledWith(1, {
        where: { id: 'auth-id' },
        data: { passwordHash: 'new-hashed-password', passwordStrength: expect.any(String) },
      });
      expect(mockTx.userAuth.update).toHaveBeenNthCalledWith(2, {
        where: { id: 'auth-id' },
        data: { passwordResetToken: null, passwordResetExpiresAt: null },
      });

      expect(result).toEqual({ message: 'Password reset successfully' });
    });

    it('should throw BadRequestException when passwords do not match', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        password: 'NewPassword123!',
        confirmPassword: 'DifferentPassword123!',
        token: 'valid-token',
      };

      await expect(service.resetPasswordByToken(resetPasswordDto)).rejects.toThrow(BadRequestException);
      await expect(service.resetPasswordByToken(resetPasswordDto)).rejects.toThrow('Passwords do not match');
      expect(mockPrismaService.userAuth.findFirst).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid token', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
        token: 'invalid-token',
      };

      mockPrismaService.userAuth.findFirst.mockResolvedValue(null);

      await expect(service.resetPasswordByToken(resetPasswordDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for expired token', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
        token: 'expired-token',
      };

      mockPrismaService.userAuth.findFirst.mockResolvedValue(null);

      await expect(service.resetPasswordByToken(resetPasswordDto)).rejects.toThrow(BadRequestException);
    });

    it('should hash password with bcrypt', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
        token: 'valid-token',
      };

      mockPrismaService.userAuth.findFirst.mockResolvedValue(mockUserAuth);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          userAuth: {
            update: jest.fn().mockResolvedValue({}),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);

      await service.resetPasswordByToken(resetPasswordDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('NewPassword123!', 10);
    });

    it('should clear password reset token and expiration after reset', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
        token: 'valid-token',
      };

      mockPrismaService.userAuth.findFirst.mockResolvedValue(mockUserAuth);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hash');

      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          userAuth: {
            update: jest.fn().mockResolvedValue({}),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);

      await service.resetPasswordByToken(resetPasswordDto);

      const transactionCallback = mockPrismaService.$transaction.mock.calls[0][0];
      const mockTx = {
        userAuth: {
          update: jest.fn().mockResolvedValue({}),
        },
      };
      await transactionCallback(mockTx);

      expect(mockTx.userAuth.update).toHaveBeenNthCalledWith(2, {
        where: { id: 'auth-id' },
        data: { passwordResetToken: null, passwordResetExpiresAt: null },
      });
    });

    it('should handle transaction errors', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
        token: 'valid-token',
      };

      mockPrismaService.userAuth.findFirst.mockResolvedValue(mockUserAuth);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hash');

      const mockTransaction = jest.fn(async (callback) => {
        const tx = {
          userAuth: {
            update: jest.fn().mockRejectedValue(new Error('Transaction failed')),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.$transaction.mockImplementation(mockTransaction);

      await expect(service.resetPasswordByToken(resetPasswordDto)).rejects.toThrow('Transaction failed');
    });
  });
});
