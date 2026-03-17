import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PhoneChangeService } from '../services/phone-change.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommonAuthService } from 'src/auth/services/common.service';
import { ProfileChangeTrackerService } from '../services/profile-change-history.service';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('PhoneChangeService', () => {
  let service: PhoneChangeService;

  const mockPrisma = {
    user: { findUnique: jest.fn(), findFirst: jest.fn() },
    $transaction: jest.fn(),
  };
  const mockCommonAuth = { generateOtp: jest.fn(), verifyOtp: jest.fn() };
  const mockTracker = { trackChanges: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PhoneChangeService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CommonAuthService, useValue: mockCommonAuth },
        { provide: ProfileChangeTrackerService, useValue: mockTracker },
      ],
    }).compile();
    service = module.get(PhoneChangeService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  // ─── verifyPassword ──────────────────────────────────────────────────

  describe('verifyPassword', () => {
    it('should throw if user/auth/passwordHash missing', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.verifyPassword('u1', 'pw')).rejects.toThrow(UnauthorizedException);

      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: null });
      await expect(service.verifyPassword('u1', 'pw')).rejects.toThrow(UnauthorizedException);

      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: null } });
      await expect(service.verifyPassword('u1', 'pw')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if password is invalid', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: 'h' } });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.verifyPassword('u1', 'pw')).rejects.toThrow(UnauthorizedException);
    });

    it('should return success if password matches', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ userAuth: { passwordHash: 'h' } });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      expect(await service.verifyPassword('u1', 'pw')).toEqual({ message: 'Password verified successfully' });
    });
  });

  // ─── validateNewPhone ────────────────────────────────────────────────

  describe('validateNewPhone', () => {
    it('should throw if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.validateNewPhone('u1', '555')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if new phone equals current', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ phoneNumber: '555' });
      await expect(service.validateNewPhone('u1', '555')).rejects.toThrow(BadRequestException);
    });

    it('should throw if phone already in use', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ phoneNumber: '111' });
      mockPrisma.user.findFirst.mockResolvedValue({ id: 'other' });
      await expect(service.validateNewPhone('u1', '555')).rejects.toThrow(BadRequestException);
    });

    it('should send OTP and return success', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ phoneNumber: '111' });
      mockPrisma.user.findFirst.mockResolvedValue(null);
      mockCommonAuth.generateOtp.mockResolvedValue(undefined);

      const result = await service.validateNewPhone('u1', '555');

      expect(mockCommonAuth.generateOtp).toHaveBeenCalledWith({ phone: '555', method: 'TEXT' });
      expect(result).toEqual({ message: 'Phone number is valid' });
    });
  });

  // ─── verifyAndUpdatePhone ────────────────────────────────────────────

  describe('verifyAndUpdatePhone', () => {
    const hints = { city: 'NY', state: 'NY', country: 'US' } as any;

    it('should throw if user not found after OTP verification', async () => {
      mockCommonAuth.verifyOtp.mockResolvedValue(undefined);
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.verifyAndUpdatePhone('u1', '1234', '555', hints)).rejects.toThrow(UnauthorizedException);
    });

    it('should update phone and track changes in a transaction', async () => {
      mockCommonAuth.verifyOtp.mockResolvedValue(undefined);
      mockPrisma.user.findUnique.mockResolvedValue({ phoneNumber: '111' });

      const txMock = { user: { update: jest.fn() } };
      mockPrisma.$transaction.mockImplementation((cb: any) => cb(txMock));
      mockTracker.trackChanges.mockResolvedValue(undefined);

      const result = await service.verifyAndUpdatePhone('u1', '1234', '555', hints);

      expect(txMock.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { phoneNumber: '555' } });
      expect(mockTracker.trackChanges).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'u1',
          oldData: { phoneNumber: '111' },
          newData: { phoneNumber: '555' },
          tx: txMock,
        })
      );
      expect(result).toEqual({ message: 'Phone number changed successfully' });
    });
  });
});
