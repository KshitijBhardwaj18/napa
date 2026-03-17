import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CrudService } from '../services/crud.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { CommonDelegateService } from '../services/common.service';
import { DelegateStatus, DelegatePermissionLevel, UserRole } from '@repo/db';
import { CreateDelegateDto, UpdateDelegateDto } from '../dto/create-delegate.dto';
import { RequestAuthContext } from 'src/auth/dto/request-user.dto';

jest.mock('src/common/config', () => ({
  config: {
    urls: {
      api: 'http://localhost:3000',
      frontend: 'http://localhost:3001',
    },
  },
}));

jest.mock('src/common/utils/string', () => ({
  randomId: jest.fn(() => 'test-invite-code'),
}));

jest.mock('src/mail/templates', () => ({
  delegateInvitationTemplate: jest.fn(() => '<html>Template</html>'),
  delegateAccessRevokeTemplate: jest.fn(() => '<html>Revoke Template</html>'),
}));

describe('CrudService', () => {
  let service: CrudService;
  let prismaService: jest.Mocked<PrismaService>;
  let mailService: jest.Mocked<MailService>;
  let commonService: jest.Mocked<CommonDelegateService>;

  const mockPrismaService = {
    $transaction: jest.fn(),
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    delegate: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockMailService = {
    sendMail: jest.fn(),
  };

  const mockCommonService = {
    ensureNoDuplicateDelegate: jest.fn(),
    canDelegateModifyFullAccessDelegate: jest.fn(),
    sendAccessChangeEmail: jest.fn(),
    generateUniqueInviteCode: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CrudService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
        {
          provide: CommonDelegateService,
          useValue: mockCommonService,
        },
      ],
    }).compile();

    service = module.get<CrudService>(CrudService);
    prismaService = module.get(PrismaService);
    mailService = module.get(MailService);
    commonService = module.get(CommonDelegateService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createDelegate', () => {
    const ownerUserId = 'owner-user-id';
    const mockAccount: RequestAuthContext = {
      actor: { id: ownerUserId, email: 'owner@example.com', name: 'Owner Name' },
      ownerUserId,
      role: UserRole.PRIMARY,
    };
    const createDelegateDto: CreateDelegateDto = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'delegate@example.com',
      confirmEmail: 'delegate@example.com',
      phoneNumber: '+1234567890',
      relationship: 'Family',
      permissionLevel: DelegatePermissionLevel.FULL_VIEW,
    };

    it('should create delegate successfully', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: ownerUserId,
        firstName: 'Inviter',
        lastName: 'Name',
      });
      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: {
            create: jest.fn().mockResolvedValue({ id: 'user-id' }),
          },
          delegate: {
            create: jest.fn().mockResolvedValue({ id: 'delegate-id' }),
          },
        };
        return await callback(tx);
      });

      const result = await service.createDelegate(createDelegateDto, ownerUserId, mockAccount);

      expect(mockMailService.sendMail).toHaveBeenCalled();
      expect(result).toEqual({ message: 'Invitation sent successfully' });
    });

    it('should handle inviter with null names', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: ownerUserId,
        firstName: null,
        lastName: null,
      });
      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: { create: jest.fn().mockResolvedValue({ id: 'user-id' }) },
          delegate: { create: jest.fn().mockResolvedValue({ id: 'delegate-id' }) },
        };
        return await callback(tx);
      });

      await service.createDelegate(createDelegateDto, ownerUserId, mockAccount);
      expect(mockMailService.sendMail).toHaveBeenCalled();
    });

    it('should handle null inviter', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: { create: jest.fn().mockResolvedValue({ id: 'user-id' }) },
          delegate: { create: jest.fn().mockResolvedValue({ id: 'delegate-id' }) },
        };
        return await callback(tx);
      });

      await service.createDelegate(createDelegateDto, ownerUserId, mockAccount);
      expect(mockMailService.sendMail).toHaveBeenCalled();
    });

    it('should throw error when ensureNoDuplicateDelegate throws', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ id: ownerUserId });
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockCommonService.ensureNoDuplicateDelegate.mockRejectedValue(new BadRequestException('Email already in use'));

      await expect(service.createDelegate(createDelegateDto, ownerUserId, mockAccount)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw error when MAX_DELEGATES limit is reached', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ id: ownerUserId });
      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.count.mockResolvedValue(5);

      await expect(service.createDelegate(createDelegateDto, ownerUserId, mockAccount)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.createDelegate(createDelegateDto, ownerUserId, mockAccount)).rejects.toThrow(
        'You have reached the maximum number of delegates'
      );
    });
  });

  describe('getAllDelegates', () => {
    it('should return all delegates for inviter', async () => {
      const mockDelegates = [
        {
          id: 'delegate-1',
          user: { id: 'user-1', email: 'delegate1@example.com' },
        },
      ];

      mockPrismaService.delegate.findMany.mockResolvedValue(mockDelegates);

      const result = await service.getAllDelegates('owner-user-id');

      expect(result).toEqual(mockDelegates);
    });

    it('should return empty array when no delegates found', async () => {
      mockPrismaService.delegate.findMany.mockResolvedValue([]);

      const result = await service.getAllDelegates('owner-user-id');

      expect(result).toEqual([]);
    });
  });

  describe('revokeDelegate', () => {
    const mockAccount: RequestAuthContext = {
      actor: { id: 'owner-user-id', email: 'owner@example.com', name: 'Owner Name' },
      ownerUserId: 'owner-user-id',
      role: UserRole.PRIMARY,
    };

    it('should revoke delegate successfully', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue({
        id: 'delegate-id',
        userId: 'user-id',
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
      });
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.user.delete.mockResolvedValue({ id: 'user-id' } as any);

      const result = await service.revokeDelegate('delegate-id', 'owner-user-id', mockAccount);

      expect(result).toEqual({ message: 'Delegate revoked successfully' });
    });

    it('should throw NotFoundException when delegate not found', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue(null);

      await expect(service.revokeDelegate('delegate-id', 'owner-user-id', mockAccount)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should send revoke email when revoking ACTIVE delegate with email', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue({
        id: 'delegate-id',
        userId: 'user-id',
        status: DelegateStatus.ACTIVE,
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        user: { id: 'user-id', email: 'delegate@example.com' },
        inviter: { id: 'owner-user-id', firstName: 'Owner', lastName: 'Name' },
      });
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.user.delete.mockResolvedValue({ id: 'user-id' } as any);

      const result = await service.revokeDelegate('delegate-id', 'owner-user-id', mockAccount);

      expect(mockMailService.sendMail).toHaveBeenCalledWith({
        to: 'delegate@example.com',
        subject: 'Access Revoked - Sentinel',
        html: '<html>Revoke Template</html>',
      });
      expect(result).toEqual({ message: 'Delegate revoked successfully' });
    });

    it('should not send revoke email when delegate has no email', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue({
        id: 'delegate-id',
        userId: 'user-id',
        status: DelegateStatus.ACTIVE,
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        user: { id: 'user-id', email: null },
        inviter: { id: 'owner-user-id', firstName: 'Owner', lastName: 'Name' },
      });
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.user.delete.mockResolvedValue({ id: 'user-id' } as any);

      const result = await service.revokeDelegate('delegate-id', 'owner-user-id', mockAccount);

      expect(mockMailService.sendMail).not.toHaveBeenCalled();
      expect(result).toEqual({ message: 'Delegate revoked successfully' });
    });

    it('should not send revoke email when delegate status is PENDING', async () => {
      mockPrismaService.delegate.findUnique.mockResolvedValue({
        id: 'delegate-id',
        userId: 'user-id',
        status: DelegateStatus.PENDING,
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        user: { id: 'user-id', email: 'delegate@example.com' },
        inviter: { id: 'owner-user-id', firstName: 'Owner', lastName: 'Name' },
      });
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.user.delete.mockResolvedValue({ id: 'user-id' } as any);

      const result = await service.revokeDelegate('delegate-id', 'owner-user-id', mockAccount);

      expect(mockMailService.sendMail).not.toHaveBeenCalled();
      expect(result).toEqual({ message: 'Delegate revoked successfully' });
    });
  });

  describe('updateDelegate', () => {
    const delegateId = 'delegate-id';
    const ownerUserId = 'owner-user-id';
    const mockAccount: RequestAuthContext = {
      actor: { id: ownerUserId, email: 'owner@example.com', name: 'Owner Name' },
      ownerUserId,
      role: UserRole.PRIMARY,
    };
    const updateDelegateDto: UpdateDelegateDto = {
      firstName: 'Updated',
      lastName: 'Name',
      email: 'updated@example.com',
      phoneNumber: '+1111111111',
      relationship: 'Updated',
      permissionLevel: DelegatePermissionLevel.FULL_ACCESS,
    };

    it('should update delegate with PENDING status', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.PENDING,
        inviteCode: 'invite-code',
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId, firstName: 'Inviter', lastName: 'Name' },
        user: { id: 'user-id', email: 'old@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockCommonService.generateUniqueInviteCode.mockResolvedValue('new-invite-code');
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: { update: jest.fn().mockResolvedValue({ id: 'user-id' }) },
          delegate: { update: jest.fn().mockResolvedValue({ id: delegateId, inviteCode: 'new-invite-code' }) },
        };
        return await callback(tx);
      });

      await service.updateDelegate(delegateId, ownerUserId, updateDelegateDto, mockAccount);

      expect(mockCommonService.generateUniqueInviteCode).toHaveBeenCalled();
      expect(mockMailService.sendMail).toHaveBeenCalled();
    });

    it('should update delegate with ACTIVE status - only permissionLevel', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.ACTIVE,
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId },
        user: { id: 'user-id', email: 'delegate@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.delegate.update.mockResolvedValue({ id: delegateId });

      await service.updateDelegate(delegateId, ownerUserId, updateDelegateDto, mockAccount);

      expect(mockPrismaService.delegate.update).toHaveBeenCalledWith({
        where: { id: delegateId, inviterId: ownerUserId },
        data: { permissionLevel: updateDelegateDto.permissionLevel },
      });
      expect(mockCommonService.sendAccessChangeEmail).toHaveBeenCalledWith(
        mockDelegate,
        updateDelegateDto.permissionLevel
      );
    });

    it('should call sendAccessChangeEmail when updating ACTIVE delegate permission level', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.ACTIVE,
        permissionLevel: DelegatePermissionLevel.LIMITED_VIEW,
        inviter: { id: ownerUserId, firstName: 'Owner', lastName: 'Name' },
        user: { id: 'user-id', email: 'delegate@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.delegate.update.mockResolvedValue({ id: delegateId });

      await service.updateDelegate(
        delegateId,
        ownerUserId,
        { ...updateDelegateDto, permissionLevel: DelegatePermissionLevel.FULL_VIEW },
        mockAccount
      );

      expect(mockCommonService.sendAccessChangeEmail).toHaveBeenCalledWith(
        mockDelegate,
        DelegatePermissionLevel.FULL_VIEW
      );
    });

    it('should not update when ACTIVE status and no permissionLevel provided', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.ACTIVE,
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId },
        user: { id: 'user-id', email: 'delegate@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);

      await service.updateDelegate(
        delegateId,
        ownerUserId,
        { ...updateDelegateDto, permissionLevel: undefined },
        mockAccount
      );

      expect(mockPrismaService.delegate.update).not.toHaveBeenCalled();
      expect(mockCommonService.sendAccessChangeEmail).not.toHaveBeenCalled();
    });

    it('should not call sendAccessChangeEmail when delegate is PENDING', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.PENDING,
        inviteCode: 'invite-code',
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId, firstName: 'Inviter', lastName: 'Name' },
        user: { id: 'user-id', email: 'old@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockCommonService.generateUniqueInviteCode.mockResolvedValue('new-invite-code');
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: { update: jest.fn().mockResolvedValue({ id: 'user-id' }) },
          delegate: { update: jest.fn().mockResolvedValue({ id: delegateId, inviteCode: 'new-invite-code' }) },
        };
        return await callback(tx);
      });

      await service.updateDelegate(delegateId, ownerUserId, updateDelegateDto, mockAccount);

      expect(mockCommonService.sendAccessChangeEmail).not.toHaveBeenCalled();
      expect(mockMailService.sendMail).toHaveBeenCalled();
    });

    it('should throw NotFoundException when delegate not found', async () => {
      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockPrismaService.delegate.findUnique.mockResolvedValue(null);

      await expect(service.updateDelegate(delegateId, ownerUserId, updateDelegateDto, mockAccount)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw BadRequestException when email/phone already in use', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.PENDING,
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId },
        user: { id: 'user-id', email: 'old@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findFirst.mockResolvedValue({ id: 'different-user-id' });

      await expect(service.updateDelegate(delegateId, ownerUserId, updateDelegateDto, mockAccount)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should not check for existing user when email and phone unchanged', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.PENDING,
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId },
        user: {
          id: 'user-id',
          email: updateDelegateDto.email,
          phoneNumber: updateDelegateDto.phoneNumber,
        },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: { update: jest.fn().mockResolvedValue({ id: 'user-id' }) },
          delegate: { update: jest.fn().mockResolvedValue({ id: delegateId }) },
        };
        return await callback(tx);
      });

      await service.updateDelegate(delegateId, ownerUserId, updateDelegateDto, mockAccount);

      expect(mockPrismaService.user.findFirst).not.toHaveBeenCalled();
    });

    it('should handle inviter with null names', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.PENDING,
        inviteCode: 'invite-code',
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId, firstName: null, lastName: null },
        user: { id: 'user-id', email: 'old@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: { update: jest.fn().mockResolvedValue({ id: 'user-id' }) },
          delegate: { update: jest.fn().mockResolvedValue({ id: delegateId }) },
        };
        return await callback(tx);
      });

      await service.updateDelegate(delegateId, ownerUserId, updateDelegateDto, mockAccount);
      expect(mockMailService.sendMail).toHaveBeenCalled();
    });

    it('should use delegate.user.email when email not provided in update', async () => {
      const mockDelegate = {
        id: delegateId,
        userId: 'user-id',
        status: DelegateStatus.PENDING,
        inviteCode: 'invite-code',
        permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        inviter: { id: ownerUserId, firstName: 'Inviter', lastName: 'Name' },
        user: { id: 'user-id', email: 'existing@example.com', phoneNumber: '+1234567890' },
      };

      mockCommonService.ensureNoDuplicateDelegate.mockResolvedValue(null);
      mockCommonService.canDelegateModifyFullAccessDelegate.mockResolvedValue(true);
      mockPrismaService.delegate.findUnique.mockResolvedValue(mockDelegate);
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          user: { update: jest.fn().mockResolvedValue({ id: 'user-id' }) },
          delegate: { update: jest.fn().mockResolvedValue({ id: delegateId }) },
        };
        return await callback(tx);
      });

      await service.updateDelegate(delegateId, ownerUserId, { ...updateDelegateDto, email: undefined }, mockAccount);

      expect(mockMailService.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: mockDelegate.user.email,
        })
      );
    });
  });
});
