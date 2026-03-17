import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { InviteService } from '../services/invite.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommonAuthService } from 'src/auth/services/common.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuthenticationMethod, DelegateStatus } from '@repo/db';
import { VerifyMFADto } from 'src/auth/dto/auth.dto';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
}));

describe('InviteService', () => {
  let service: InviteService;
  let prismaService: jest.Mocked<PrismaService>;
  let commonAuthService: jest.Mocked<CommonAuthService>;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  const mockPrismaService = {
    delegate: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    userAuth: {
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockCommonAuthService = {
    generateOtp: jest.fn(),
    verifyMFA: jest.fn(),
  };

  const mockEventEmitter = {
    emit: jest.fn(),
  };

  const mockDelegate = {
    id: 'delegate-id',
    userId: 'user-id',
    inviteCode: 'valid-token',
    expiresAt: new Date(Date.now() + 86400000),
    status: DelegateStatus.PENDING,
    user: {
      id: 'user-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '+1234567890',
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InviteService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: CommonAuthService,
          useValue: mockCommonAuthService,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
      ],
    }).compile();

    service = module.get<InviteService>(InviteService);
    prismaService = module.get(PrismaService);
    commonAuthService = module.get(CommonAuthService);
    eventEmitter = module.get(EventEmitter2);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('isInviteCodeValid', () => {
    it('should throw BadRequestException when delegate is not found', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(null);

      await expect(service.isInviteCodeValid('invalid-token')).rejects.toThrow(BadRequestException);
      await expect(service.isInviteCodeValid('invalid-token')).rejects.toThrow('Invalid invite code');
    });

    it('should return delegate when invite code is valid', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      const result = await service.isInviteCodeValid('valid-token');

      expect(result).toEqual(mockDelegate);
      expect(mockPrismaService.delegate.findUnique).toHaveBeenCalledWith({
        where: {
          inviteCode: 'valid-token',
          expiresAt: { gt: expect.any(Date) },
          status: DelegateStatus.PENDING,
        },
        include: { user: true },
      });
    });
  });

  describe('createProfile', () => {
    it('should throw BadRequestException when firstName does not match', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      await expect(
        service.createProfile({
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'test@example.com',
          phoneNumber: '+1234567890',
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when lastName does not match', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      await expect(
        service.createProfile({
          firstName: 'John',
          lastName: 'Smith',
          email: 'test@example.com',
          phoneNumber: '+1234567890',
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when email does not match', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      await expect(
        service.createProfile({
          firstName: 'John',
          lastName: 'Doe',
          email: 'different@example.com',
          phoneNumber: '+1234567890',
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when phoneNumber does not match', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      await expect(
        service.createProfile({
          firstName: 'John',
          lastName: 'Doe',
          email: 'test@example.com',
          phoneNumber: '+9876543210',
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should return success when all information matches', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      const result = await service.createProfile({
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        phoneNumber: '+1234567890',
        token: 'valid-token',
      });

      expect(result).toEqual({ status: 'SUCCESS' });
    });
  });

  describe('createPassword', () => {
    it('should throw BadRequestException when passwords do not match', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      await expect(
        service.createPassword({
          password: 'Password123!',
          confirmPassword: 'Different123!',
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should create password successfully', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      mockPrismaService.user.update.mockResolvedValue({ id: 'user-id' });

      const result = await service.createPassword({
        password: 'Password123!',
        confirmPassword: 'Password123!',
        token: 'valid-token',
      });

      expect(bcrypt.hash).toHaveBeenCalledWith('Password123!', 10);
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id' },
        data: {
          userAuth: {
            upsert: {
              where: { userId: 'user-id' },
              update: { passwordHash: 'hashed-password' },
              create: { passwordHash: 'hashed-password' },
            },
          },
        },
      });
      expect(result).toEqual({ status: 'SUCCESS' });
    });
  });

  describe('createMfa', () => {
    it('should throw BadRequestException when user does not exist', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.createMfa({
          method: AuthenticationMethod.TEXT,
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when userAuth does not exist', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        userAuth: null,
      });

      await expect(
        service.createMfa({
          method: AuthenticationMethod.TEXT,
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when passwordHash does not exist', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        userAuth: { id: 'auth-id', passwordHash: null },
      });

      await expect(
        service.createMfa({
          method: AuthenticationMethod.TEXT,
          token: 'valid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should create MFA with TEXT method successfully', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        phoneNumber: '+1234567890',
        userAuth: { id: 'auth-id', passwordHash: 'hashed-password' },
      });
      mockCommonAuthService.generateOtp.mockResolvedValue(undefined);

      const result = await service.createMfa({
        method: AuthenticationMethod.TEXT,
        token: 'valid-token',
      });

      expect(mockCommonAuthService.generateOtp).toHaveBeenCalledWith({
        phone: '+1234567890',
        method: AuthenticationMethod.TEXT,
      });
      expect(result).toEqual({ message: 'MFA created successfully' });
    });

    it('should create MFA with TEXT method when phoneNumber is null', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        phoneNumber: null,
        userAuth: { id: 'auth-id', passwordHash: 'hashed-password' },
      });
      mockCommonAuthService.generateOtp.mockResolvedValue(undefined);

      const result = await service.createMfa({
        method: AuthenticationMethod.TEXT,
        token: 'valid-token',
      });

      expect(mockCommonAuthService.generateOtp).toHaveBeenCalledWith({
        phone: '',
        method: AuthenticationMethod.TEXT,
      });
      expect(result).toEqual({ message: 'MFA created successfully' });
    });

    it('should create MFA with EMAIL method successfully', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        userAuth: { id: 'auth-id', passwordHash: 'hashed-password' },
      });

      const mockTx = {
        userAuth: {
          update: jest.fn().mockResolvedValue({
            id: 'auth-id',
            isVerified: true,
            twoFactorEnabled: true,
            twoFactorMethod: AuthenticationMethod.EMAIL,
          }),
        },
        delegate: {
          update: jest.fn().mockResolvedValue({
            id: 'delegate-id',
            status: DelegateStatus.ACTIVE,
          }),
        },
      };

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      const result = await service.createMfa({
        method: AuthenticationMethod.EMAIL,
        token: 'valid-token',
      });

      expect(mockCommonAuthService.generateOtp).not.toHaveBeenCalled();
      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(mockTx.userAuth.update).toHaveBeenCalledWith({
        where: { id: 'auth-id' },
        data: {
          isVerified: true,
          twoFactorEnabled: true,
          twoFactorMethod: AuthenticationMethod.EMAIL,
        },
      });
      expect(mockTx.delegate.update).toHaveBeenCalledWith({
        where: { userId: 'user-id' },
        data: {
          status: DelegateStatus.ACTIVE,
        },
      });
      expect(mockEventEmitter.emit).toHaveBeenCalledWith('delegate.updated', { delegateId: 'delegate-id' });
      expect(result).toEqual({ message: 'MFA created successfully' });
    });

    it('should create MFA with EMAIL method when email is null', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: null,
        userAuth: { id: 'auth-id', passwordHash: 'hashed-password' },
      });

      const mockTx = {
        userAuth: {
          update: jest.fn().mockResolvedValue({
            id: 'auth-id',
            isVerified: true,
            twoFactorEnabled: true,
            twoFactorMethod: AuthenticationMethod.EMAIL,
          }),
        },
        delegate: {
          update: jest.fn().mockResolvedValue({
            id: 'delegate-id',
            status: DelegateStatus.ACTIVE,
          }),
        },
      };

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      const result = await service.createMfa({
        method: AuthenticationMethod.EMAIL,
        token: 'valid-token',
      });

      expect(mockCommonAuthService.generateOtp).not.toHaveBeenCalled();
      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(mockTx.userAuth.update).toHaveBeenCalledWith({
        where: { id: 'auth-id' },
        data: {
          isVerified: true,
          twoFactorEnabled: true,
          twoFactorMethod: AuthenticationMethod.EMAIL,
        },
      });
      expect(mockTx.delegate.update).toHaveBeenCalledWith({
        where: { userId: 'user-id' },
        data: {
          status: DelegateStatus.ACTIVE,
        },
      });
      expect(mockEventEmitter.emit).toHaveBeenCalledWith('delegate.updated', { delegateId: 'delegate-id' });
      expect(result).toEqual({ message: 'MFA created successfully' });
    });
  });

  describe('verifyMfa', () => {
    it('should verify MFA and activate delegate successfully', async () => {
      const verifyMfaDto: VerifyMFADto = {
        code: '123456',
        method: AuthenticationMethod.EMAIL,
        email: 'test@example.com',
      };

      mockCommonAuthService.verifyMFA.mockResolvedValue(undefined);
      mockPrismaService.user.findUnique.mockResolvedValue({ id: 'user-id' });
      mockPrismaService.delegate.update.mockResolvedValue({
        id: 'delegate-id',
        status: DelegateStatus.ACTIVE,
      });

      const result = await service.verifyMfa(verifyMfaDto);

      expect(mockCommonAuthService.verifyMFA).toHaveBeenCalledWith(verifyMfaDto);
      expect(mockPrismaService.delegate.update).toHaveBeenCalledWith({
        where: { userId: 'user-id' },
        data: { status: DelegateStatus.ACTIVE },
      });
      expect(mockEventEmitter.emit).toHaveBeenCalledWith('delegate.updated', { delegateId: 'delegate-id' });
      expect(result).toEqual({ message: 'MFA verified successfully' });
    });

    it('should handle case when user is not found', async () => {
      const verifyMfaDto: VerifyMFADto = {
        code: '123456',
        method: AuthenticationMethod.EMAIL,
        email: 'test@example.com',
      };

      mockCommonAuthService.verifyMFA.mockResolvedValue(undefined);
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.delegate.update.mockResolvedValue({
        id: 'delegate-id',
        status: DelegateStatus.ACTIVE,
      });

      const result = await service.verifyMfa(verifyMfaDto);

      expect(mockPrismaService.delegate.update).toHaveBeenCalledWith({
        where: { userId: undefined },
        data: { status: DelegateStatus.ACTIVE },
      });
      expect(mockEventEmitter.emit).toHaveBeenCalledWith('delegate.updated', { delegateId: 'delegate-id' });
      expect(result).toEqual({ message: 'MFA verified successfully' });
    });
  });
});
