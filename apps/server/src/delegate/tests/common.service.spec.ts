import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { CommonDelegateService } from '../services/common.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { DelegateStatus, DelegatePermissionLevel, UserRole } from '@repo/db';
import { RequestAuthContext } from 'src/auth/dto/request-user.dto';

jest.mock('src/common/config', () => ({
  config: { urls: { api: 'http://localhost:3000', frontend: 'http://localhost:3001' } },
}));

jest.mock('src/mail/templates', () => ({
  delegateAccessChangeTemplate: jest.fn(() => '<html>Access Change Template</html>'),
}));

describe('CommonService (Delegate)', () => {
  let service: CommonDelegateService;

  const mockPrismaService = { user: { findFirst: jest.fn() } };
  const mockMailService = { sendMail: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommonDelegateService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: MailService, useValue: mockMailService },
      ],
    }).compile();

    service = module.get<CommonDelegateService>(CommonDelegateService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create instance with constructor', () => {
    const newService = new CommonDelegateService(mockPrismaService as any, mockMailService as any);
    expect(newService).toBeInstanceOf(CommonDelegateService);
  });

  describe('ensureNoDuplicateDelegate', () => {
    const ownerUserId = 'owner-user-id';

    it('should return null when no existing delegate is found', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue(null);

      const result = await service.ensureNoDuplicateDelegate({
        email: 'test@example.com',
        phoneNumber: '+1234567890',
        ownerUserId,
      });

      expect(result).toBeNull();
    });

    it('should throw when delegate is PENDING for same inviter', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue({
        email: 'test@example.com',
        delegate: { inviterId: ownerUserId, status: DelegateStatus.PENDING },
      });

      await expect(service.ensureNoDuplicateDelegate({ email: 'test@example.com', ownerUserId })).rejects.toThrow(
        new BadRequestException('Delegate is already invited in your account')
      );
    });

    it('should throw when delegate is ACTIVE for same inviter', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue({
        email: 'test@example.com',
        delegate: { inviterId: ownerUserId, status: DelegateStatus.ACTIVE },
      });

      await expect(service.ensureNoDuplicateDelegate({ email: 'test@example.com', ownerUserId })).rejects.toThrow(
        new BadRequestException('Delegate is already active in your account')
      );
    });

    it('should throw when email matches existing user', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue({
        email: 'test@example.com',
        phoneNumber: '+1234567890',
        delegate: null,
      });

      await expect(
        service.ensureNoDuplicateDelegate({ email: 'test@example.com', phoneNumber: '+1234567890', ownerUserId })
      ).rejects.toThrow(new BadRequestException('Email already in use'));
    });

    it('should throw when phoneNumber matches existing user', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue({
        email: 'different@example.com',
        phoneNumber: '+1234567890',
        delegate: null,
      });

      await expect(
        service.ensureNoDuplicateDelegate({ email: 'test@example.com', phoneNumber: '+1234567890', ownerUserId })
      ).rejects.toThrow(new BadRequestException('Phone number already in use'));
    });

    it('should exclude delegate with notDelegateId when provided', async () => {
      mockPrismaService.user.findFirst.mockResolvedValue(null);

      await service.ensureNoDuplicateDelegate({
        email: 'test@example.com',
        phoneNumber: '+1234567890',
        ownerUserId,
        notDelegateId: 'exclude-id',
      });

      expect(mockPrismaService.user.findFirst).toHaveBeenCalledWith({
        where: {
          OR: [
            { delegate: { is: null } },
            {
              delegate: {
                NOT: {
                  id: 'exclude-id',
                },
              },
            },
          ],
        },
        include: { delegate: true },
      });
    });
  });

  describe('canDelegateModifyFullAccessDelegate', () => {
    const primaryUser: RequestAuthContext = {
      actor: { id: 'user-id', email: 'user@example.com', name: 'User Name' },
      ownerUserId: 'owner-user-id',
      role: UserRole.PRIMARY,
    };

    const delegateUser: RequestAuthContext = {
      actor: { id: 'user-id', email: 'user@example.com', name: 'User Name' },
      ownerUserId: 'owner-user-id',
      role: UserRole.DELEGATE,
      permissionLevel: DelegatePermissionLevel.FULL_VIEW,
    };

    it('should return true when user is PRIMARY role', () => {
      expect(service.canDelegateModifyFullAccessDelegate(DelegatePermissionLevel.FULL_ACCESS, primaryUser)).toBe(true);
    });

    it('should return true when delegate permission is not FULL_ACCESS', () => {
      expect(service.canDelegateModifyFullAccessDelegate(DelegatePermissionLevel.FULL_VIEW, delegateUser)).toBe(true);
    });

    it('should throw ForbiddenException when delegate tries to modify FULL_ACCESS delegate', () => {
      expect(() =>
        service.canDelegateModifyFullAccessDelegate(DelegatePermissionLevel.FULL_ACCESS, delegateUser)
      ).toThrow(new ForbiddenException('You are not authorized to modify a full access delegate'));
    });
  });

  describe('sendAccessChangeEmail', () => {
    const mockDelegate = {
      permissionLevel: DelegatePermissionLevel.FULL_VIEW,
      user: { email: 'delegate@example.com' },
      inviter: { firstName: 'Inviter', lastName: 'Name' },
    };

    it('should send email when access level changes', () => {
      service.sendAccessChangeEmail(mockDelegate as any, DelegatePermissionLevel.FULL_ACCESS);

      expect(mockMailService.sendMail).toHaveBeenCalledWith({
        to: 'delegate@example.com',
        subject: 'Access Level Changed - Sentinel',
        html: '<html>Access Change Template</html>',
      });
    });

    it('should not send email when access level is the same', () => {
      service.sendAccessChangeEmail(mockDelegate as any, DelegatePermissionLevel.FULL_VIEW);

      expect(mockMailService.sendMail).not.toHaveBeenCalled();
    });

    it('should handle delegate with null user email', () => {
      const delegateWithNullEmail = { ...mockDelegate, user: { email: null } };

      service.sendAccessChangeEmail(delegateWithNullEmail as any, DelegatePermissionLevel.FULL_ACCESS);

      expect(mockMailService.sendMail).toHaveBeenCalledWith({
        to: '',
        subject: 'Access Level Changed - Sentinel',
        html: '<html>Access Change Template</html>',
      });
    });

    it('should handle inviter with null names', () => {
      const delegateWithNullNames = { ...mockDelegate, inviter: { firstName: null, lastName: null } };

      service.sendAccessChangeEmail(delegateWithNullNames as any, DelegatePermissionLevel.FULL_ACCESS);

      expect(mockMailService.sendMail).toHaveBeenCalled();
    });

    it('should send email when changing from FULL_ACCESS to LIMITED_VIEW', () => {
      const fullAccessDelegate = { ...mockDelegate, permissionLevel: DelegatePermissionLevel.FULL_ACCESS };

      service.sendAccessChangeEmail(fullAccessDelegate as any, DelegatePermissionLevel.LIMITED_VIEW);

      expect(mockMailService.sendMail).toHaveBeenCalled();
    });

    it('should send email when changing from LIMITED_VIEW to FULL_VIEW', () => {
      const limitedViewDelegate = { ...mockDelegate, permissionLevel: DelegatePermissionLevel.LIMITED_VIEW };

      service.sendAccessChangeEmail(limitedViewDelegate as any, DelegatePermissionLevel.FULL_VIEW);

      expect(mockMailService.sendMail).toHaveBeenCalled();
    });
  });

  describe('generateUniqueInviteCode', () => {
    it('should loop until unique invite code is found', async () => {
      const tx = {
        delegate: {
          findUnique: jest.fn().mockResolvedValueOnce({ id: 'existing' }).mockResolvedValueOnce(null),
        },
      };

      const inviteCode = await service.generateUniqueInviteCode(tx);

      expect(typeof inviteCode).toBe('string');
      expect(inviteCode.length).toBeGreaterThan(0);
      expect(tx.delegate.findUnique).toHaveBeenCalledTimes(2);
    });
  });
});
