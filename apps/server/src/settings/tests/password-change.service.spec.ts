import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PasswordChangeService } from '../services/password-change.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommonAuthService } from 'src/auth/services/common.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');
jest.mock('src/common/helpers/password.helper', () => ({
  calculatePasswordStrength: jest.fn().mockReturnValue('STRONG'),
}));

describe('PasswordChangeService', () => {
  let service: PasswordChangeService;

  const mockPrisma = {
    user: { findUnique: jest.fn() },
    userAuth: { update: jest.fn() },
  };
  const mockCommonAuth = { generateOtp: jest.fn(), verifyOtp: jest.fn() };
  const mockJwt = { signAsync: jest.fn(), verifyAsync: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PasswordChangeService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CommonAuthService, useValue: mockCommonAuth },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();
    service = module.get(PasswordChangeService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  // ─── changePassword ──────────────────────────────────────────────────

  describe('changePassword', () => {
    const validDto = { currentPassword: 'old', newPassword: 'new', confirmPassword: 'new' };

    it('should throw if passwords do not match', async () => {
      await expect(service.changePassword('u1', { ...validDto, confirmPassword: 'x' })).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw if new password equals current', async () => {
      await expect(
        service.changePassword('u1', { currentPassword: 'a', newPassword: 'a', confirmPassword: 'a' })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw if user/auth/passwordHash missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.changePassword('u1', validDto)).rejects.toThrow(BadRequestException);

      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: null });
      await expect(service.changePassword('u1', validDto)).rejects.toThrow(BadRequestException);

      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: null } });
      await expect(service.changePassword('u1', validDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw Unauthorized if current password is wrong', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: 'hashed' } });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.changePassword('u1', validDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should update password on success', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: 'hashed' } });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (bcrypt.hash as jest.Mock).mockResolvedValue('newHash');

      const result = await service.changePassword('u1', validDto);

      expect(mockPrisma.userAuth.update).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        data: { passwordHash: 'newHash', passwordStrength: 'STRONG' },
      });
      expect(result).toEqual({ message: 'Password updated successfully' });
    });
  });

  // ─── sendPasswordResetOTP ────────────────────────────────────────────

  describe('sendPasswordResetOTP', () => {
    it('should throw if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.sendPasswordResetOTP('u1')).rejects.toThrow(BadRequestException);
    });

    it('should throw if userAuth missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: null });
      await expect(service.sendPasswordResetOTP('u1')).rejects.toThrow(BadRequestException);
    });

    it('should throw if email missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: null });
      await expect(service.sendPasswordResetOTP('u1')).rejects.toThrow(BadRequestException);
    });

    it('should generate OTP and return success', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: 'a@b.com' });
      mockCommonAuth.generateOtp.mockResolvedValue(undefined);

      const result = await service.sendPasswordResetOTP('u1');

      expect(mockCommonAuth.generateOtp).toHaveBeenCalledWith({ email: 'a@b.com', method: 'EMAIL' });
      expect(result).toEqual({ message: 'OTP sent to your email successfully' });
    });
  });

  // ─── verifyPasswordResetOTP ──────────────────────────────────────────

  describe('verifyPasswordResetOTP', () => {
    it('should throw if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.verifyPasswordResetOTP('u1', '1234')).rejects.toThrow(BadRequestException);
    });

    it('should throw if userAuth missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: null });
      await expect(service.verifyPasswordResetOTP('u1', '1234')).rejects.toThrow(BadRequestException);
    });

    it('should throw if email missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: null });
      await expect(service.verifyPasswordResetOTP('u1', '1234')).rejects.toThrow(BadRequestException);
    });

    it('should verify OTP and return token', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: 'a@b.com' });
      mockCommonAuth.verifyOtp.mockResolvedValue({ id: 'otp1', email: 'a@b.com', method: 'EMAIL', expiresAt: 'exp' });
      mockJwt.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyPasswordResetOTP('u1', '1234');

      expect(result).toEqual({ message: 'OTP verified successfully', token: 'jwt-token' });
    });
  });

  // ─── resetPasswordAfterOTP ───────────────────────────────────────────

  describe('resetPasswordAfterOTP', () => {
    const validDto = { password: 'new', confirmPassword: 'new', token: 'tok' };

    it('should throw Unauthorized if token invalid', async () => {
      mockJwt.verifyAsync.mockResolvedValue(null);
      await expect(service.resetPasswordAfterOTP('u1', validDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if passwords do not match', async () => {
      mockJwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
      await expect(service.resetPasswordAfterOTP('u1', { ...validDto, confirmPassword: 'x' })).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw if user not found', async () => {
      mockJwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.resetPasswordAfterOTP('u1', validDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw if userAuth missing', async () => {
      mockJwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: null });
      await expect(service.resetPasswordAfterOTP('u1', validDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw if passwordHash not set', async () => {
      mockJwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: null } });
      await expect(service.resetPasswordAfterOTP('u1', validDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw if new password same as current', async () => {
      mockJwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: 'oldHash' } });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      await expect(service.resetPasswordAfterOTP('u1', validDto)).rejects.toThrow(BadRequestException);
    });

    it('should reset password on success', async () => {
      mockJwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: 'oldHash' } });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      (bcrypt.hash as jest.Mock).mockResolvedValue('h');

      const result = await service.resetPasswordAfterOTP('u1', validDto);

      expect(mockPrisma.userAuth.update).toHaveBeenCalled();
      expect(result).toEqual({ message: 'Password reset successfully' });
    });
  });
});
