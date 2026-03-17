import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { TwoFactorAuthService } from '../services/two-factor-auth.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommonAuthService } from 'src/auth/services/common.service';
import { AuthenticationMethod } from '@repo/db';

describe('TwoFactorAuthService', () => {
  let service: TwoFactorAuthService;

  const mockPrisma = {
    userAuth: { findUnique: jest.fn(), update: jest.fn() },
    user: { findUnique: jest.fn() },
  };
  const mockCommonAuth = { generateOtp: jest.fn(), verifyOtp: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TwoFactorAuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CommonAuthService, useValue: mockCommonAuth },
      ],
    }).compile();
    service = module.get(TwoFactorAuthService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  // ─── get2FAStatus ────────────────────────────────────────────────────

  describe('get2FAStatus', () => {
    it('should throw if userAuth not found', async () => {
      mockPrisma.userAuth.findUnique.mockResolvedValue(null);
      await expect(service.get2FAStatus('u1')).rejects.toThrow(BadRequestException);
    });

    it('should return 2FA status fields', async () => {
      mockPrisma.userAuth.findUnique.mockResolvedValue({
        twoFactorEnabled: true,
        twoFactorMethod: 'EMAIL',
        passwordStrength: 'STRONG',
      });

      expect(await service.get2FAStatus('u1')).toEqual({
        twoFactorEnabled: true,
        twoFactorMethod: 'EMAIL',
        passwordStrength: 'STRONG',
      });
    });
  });

  // ─── toggle2FA ───────────────────────────────────────────────────────

  describe('toggle2FA', () => {
    it('should throw if userAuth not found', async () => {
      mockPrisma.userAuth.findUnique.mockResolvedValue(null);
      await expect(service.toggle2FA('u1')).rejects.toThrow(BadRequestException);
    });

    it('should enable 2FA when currently disabled', async () => {
      mockPrisma.userAuth.findUnique.mockResolvedValue({ twoFactorEnabled: false });

      const result = await service.toggle2FA('u1');

      expect(mockPrisma.userAuth.update).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        data: { twoFactorEnabled: true, twoFactorMethod: null },
      });
      expect(result).toEqual({ message: '2FA enabled successfully' });
    });

    it('should disable 2FA when currently enabled', async () => {
      mockPrisma.userAuth.findUnique.mockResolvedValue({ twoFactorEnabled: true });

      const result = await service.toggle2FA('u1');

      expect(mockPrisma.userAuth.update).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        data: { twoFactorEnabled: false, twoFactorMethod: null },
      });
      expect(result).toEqual({ message: '2FA disabled successfully' });
    });
  });

  // ─── sendActivationOTP ───────────────────────────────────────────────

  describe('sendActivationOTP', () => {
    it('should throw if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.sendActivationOTP('u1', AuthenticationMethod.EMAIL)).rejects.toThrow(BadRequestException);
    });

    it('should throw if userAuth missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: null });
      await expect(service.sendActivationOTP('u1', AuthenticationMethod.EMAIL)).rejects.toThrow(BadRequestException);
    });

    it('should throw if EMAIL method but no email', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: null, phoneNumber: '555' });
      await expect(service.sendActivationOTP('u1', AuthenticationMethod.EMAIL)).rejects.toThrow(BadRequestException);
    });

    it('should throw if TEXT method but no phone', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: 'a@b.com', phoneNumber: null });
      await expect(service.sendActivationOTP('u1', AuthenticationMethod.TEXT)).rejects.toThrow(BadRequestException);
    });

    it('should send OTP via EMAIL', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: 'a@b.com', phoneNumber: '555' });
      mockCommonAuth.generateOtp.mockResolvedValue(undefined);

      const result = await service.sendActivationOTP('u1', AuthenticationMethod.EMAIL);

      expect(mockCommonAuth.generateOtp).toHaveBeenCalledWith({
        email: 'a@b.com',
        phone: undefined,
        method: AuthenticationMethod.EMAIL,
      });
      expect(result).toEqual({ message: 'OTP sent successfully' });
    });

    it('should send OTP via TEXT', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: 'a@b.com', phoneNumber: '555' });
      mockCommonAuth.generateOtp.mockResolvedValue(undefined);

      const result = await service.sendActivationOTP('u1', AuthenticationMethod.TEXT);

      expect(mockCommonAuth.generateOtp).toHaveBeenCalledWith({
        email: undefined,
        phone: '555',
        method: AuthenticationMethod.TEXT,
      });
      expect(result).toEqual({ message: 'OTP sent successfully' });
    });

    it('should use empty string fallback when phoneNumber becomes null after guard', async () => {
      let accessCount = 0;
      const user = {
        userAuth: {},
        email: 'a@b.com',
        get phoneNumber() {
          return ++accessCount === 1 ? '555' : null;
        },
      };
      mockPrisma.user.findUnique.mockResolvedValue(user);
      mockCommonAuth.generateOtp.mockResolvedValue(undefined);

      await service.sendActivationOTP('u1', AuthenticationMethod.TEXT);

      expect(mockCommonAuth.generateOtp).toHaveBeenCalledWith({
        email: undefined,
        phone: '',
        method: AuthenticationMethod.TEXT,
      });
    });
  });

  // ─── verifyAndActivate2FAMethod ──────────────────────────────────────

  describe('verifyAndActivate2FAMethod', () => {
    it('should throw if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(
        service.verifyAndActivate2FAMethod('u1', { otp: '1234', method: AuthenticationMethod.EMAIL })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw if userAuth missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: null });
      await expect(
        service.verifyAndActivate2FAMethod('u1', { otp: '1234', method: AuthenticationMethod.EMAIL })
      ).rejects.toThrow(BadRequestException);
    });

    it('should verify OTP and activate EMAIL method', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: 'a@b.com', phoneNumber: null });
      mockCommonAuth.verifyOtp.mockResolvedValue(undefined);

      const result = await service.verifyAndActivate2FAMethod('u1', {
        otp: '1234',
        method: AuthenticationMethod.EMAIL,
      });

      expect(mockCommonAuth.verifyOtp).toHaveBeenCalledWith({
        email: 'a@b.com',
        phone: undefined,
        otp: '1234',
        method: AuthenticationMethod.EMAIL,
      });
      expect(mockPrisma.userAuth.update).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        data: { twoFactorMethod: AuthenticationMethod.EMAIL, twoFactorEnabled: true },
      });
      expect(result).toEqual({ message: 'Email authentication activated successfully' });
    });

    it('should verify OTP and activate TEXT method', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: null, phoneNumber: '555' });
      mockCommonAuth.verifyOtp.mockResolvedValue(undefined);

      const result = await service.verifyAndActivate2FAMethod('u1', { otp: '1234', method: AuthenticationMethod.TEXT });

      expect(mockCommonAuth.verifyOtp).toHaveBeenCalledWith({
        email: undefined,
        phone: '555',
        otp: '1234',
        method: AuthenticationMethod.TEXT,
      });
      expect(result).toEqual({ message: 'Mobile text authentication activated successfully' });
    });

    it('should use empty string fallback when phoneNumber is null for TEXT method', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: {}, email: null, phoneNumber: null });
      mockCommonAuth.verifyOtp.mockResolvedValue(undefined);

      const result = await service.verifyAndActivate2FAMethod('u1', { otp: '1234', method: AuthenticationMethod.TEXT });

      expect(mockCommonAuth.verifyOtp).toHaveBeenCalledWith({
        email: undefined,
        phone: '',
        otp: '1234',
        method: AuthenticationMethod.TEXT,
      });
      expect(result).toEqual({ message: 'Mobile text authentication activated successfully' });
    });
  });
});
