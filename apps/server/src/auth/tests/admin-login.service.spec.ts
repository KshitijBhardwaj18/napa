import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AdminLoginService } from '../services/admin-login.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { CommonAuthService } from '../services/common.service';
import { AuthenticationMethod } from '@repo/db';

jest.mock('src/common/config', () => ({
  config: {
    jwt: { secret: 'test-secret', expiresIn: '1h' },
  },
}));

describe('AdminLoginService', () => {
  let service: AdminLoginService;

  const mockPrisma = {
    adminUser: {
      findUnique: jest.fn(),
    },
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  const mockCommonAuthService = {
    generateOtp: jest.fn(),
    verifyOtp: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminLoginService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwtService },
        { provide: CommonAuthService, useValue: mockCommonAuthService },
      ],
    }).compile();

    service = module.get<AdminLoginService>(AdminLoginService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('sendOtp', () => {
    it('should throw NotFoundException if admin not found', async () => {
      mockPrisma.adminUser.findUnique.mockResolvedValue(null);

      await expect(service.sendOtp('test@admin.com')).rejects.toThrow(NotFoundException);
    });

    it('should generate OTP if admin is found', async () => {
      mockPrisma.adminUser.findUnique.mockResolvedValue({ id: '1', email: 'test@admin.com' });
      mockCommonAuthService.generateOtp.mockResolvedValue(undefined);

      const result = await service.sendOtp('test@admin.com');

      expect(mockCommonAuthService.generateOtp).toHaveBeenCalledWith({
        email: 'test@admin.com',
        method: AuthenticationMethod.EMAIL,
      });
      expect(result).toEqual({ message: 'OTP sent to email' });
    });
  });

  describe('verifyOtp', () => {
    it('should throw NotFoundException if admin not found after verification', async () => {
      mockCommonAuthService.verifyOtp.mockResolvedValue(undefined);
      mockPrisma.adminUser.findUnique.mockResolvedValue(null);

      await expect(service.verifyOtp('test@admin.com', '1234')).rejects.toThrow(NotFoundException);
    });

    it('should verify OTP and return a token with admin details', async () => {
      const mockAdmin = { id: '1', email: 'test@admin.com', firstName: 'Admin', lastName: 'User' };
      mockCommonAuthService.verifyOtp.mockResolvedValue(undefined);
      mockPrisma.adminUser.findUnique.mockResolvedValue(mockAdmin);
      mockJwtService.signAsync.mockResolvedValue('test-token');

      const result = await service.verifyOtp('test@admin.com', '1234');

      expect(mockCommonAuthService.verifyOtp).toHaveBeenCalledWith({
        email: 'test@admin.com',
        otp: '1234',
        method: AuthenticationMethod.EMAIL,
      });
      expect(mockJwtService.signAsync).toHaveBeenCalledWith(
        { sub: '1', id: '1', email: 'test@admin.com', firstName: 'Admin', lastName: 'User' },
        { secret: 'test-secret', expiresIn: '1h' }
      );
      expect(result).toEqual({
        token: 'test-token',
        admin: { id: '1', email: 'test@admin.com', firstName: 'Admin', lastName: 'User' },
      });
    });
  });

  describe('me', () => {
    it('should throw NotFoundException if admin not found', async () => {
      mockPrisma.adminUser.findUnique.mockResolvedValue(null);

      await expect(service.me('1')).rejects.toThrow(NotFoundException);
    });

    it('should return admin details if found', async () => {
      const mockAdmin = {
        id: '1',
        email: 'test@admin.com',
        firstName: 'Admin',
        lastName: 'User',
        extraField: 'remove',
      };
      mockPrisma.adminUser.findUnique.mockResolvedValue(mockAdmin);

      const result = await service.me('1');

      expect(result).toEqual({
        id: '1',
        email: 'test@admin.com',
        firstName: 'Admin',
        lastName: 'User',
      });
    });
  });
});
