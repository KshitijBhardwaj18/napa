import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProfileSettingsService } from '../services/profile-settings.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProfileChangeTrackerService } from '../services/profile-change-history.service';

describe('ProfileSettingsService', () => {
  let service: ProfileSettingsService;

  const mockPrisma = {
    user: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  };
  const mockTracker = { trackChanges: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileSettingsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ProfileChangeTrackerService, useValue: mockTracker },
      ],
    }).compile();
    service = module.get(ProfileSettingsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  // ─── getProfile ──────────────────────────────────────────────────────

  describe('getProfile', () => {
    it('should throw NotFoundException if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.getProfile('u1')).rejects.toThrow(NotFoundException);
    });

    it('should return user with profile', async () => {
      const user = { id: 'u1', userProfile: { street: '123' } };
      mockPrisma.user.findUnique.mockResolvedValue(user);

      expect(await service.getProfile('u1')).toEqual(user);
    });
  });

  // ─── updateProfile ──────────────────────────────────────────────────

  describe('updateProfile', () => {
    const hints = { city: 'NY', state: 'NY', country: 'US' } as any;

    it('should throw NotFoundException if user not found inside transaction', async () => {
      const txMock = {
        user: { findUnique: jest.fn().mockResolvedValue(null), update: jest.fn() },
        userProfile: { upsert: jest.fn() },
      };
      mockPrisma.$transaction.mockImplementation((cb: any) => cb(txMock));

      await expect(service.updateProfile('u1', { firstName: 'X' } as any, hints)).rejects.toThrow(NotFoundException);
    });

    it('should update user fields only when no profile data changed', async () => {
      const txMock = {
        user: {
          findUnique: jest.fn().mockResolvedValue({ id: 'u1', firstName: 'A', userProfile: null }),
          update: jest.fn(),
        },
        userProfile: { upsert: jest.fn() },
      };
      mockPrisma.$transaction.mockImplementation((cb: any) => cb(txMock));
      mockTracker.trackChanges.mockResolvedValue(undefined);

      const result = await service.updateProfile('u1', { firstName: 'B' } as any, hints);

      expect(txMock.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { firstName: 'B' } });
      expect(txMock.userProfile.upsert).not.toHaveBeenCalled();
      expect(result).toEqual({ message: 'Profile updated successfully' });
    });

    it('should upsert userProfile when profile-related data is present', async () => {
      const txMock = {
        user: {
          findUnique: jest.fn().mockResolvedValue({ id: 'u1', userProfile: {} }),
          update: jest.fn(),
        },
        userProfile: { upsert: jest.fn() },
      };
      mockPrisma.$transaction.mockImplementation((cb: any) => cb(txMock));
      mockTracker.trackChanges.mockResolvedValue(undefined);

      await service.updateProfile('u1', { street: '123 Main', city: 'LA' } as any, hints);

      expect(txMock.userProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'u1' },
          update: expect.objectContaining({ street: '123 Main', city: 'LA' }),
          create: expect.objectContaining({ userId: 'u1', street: '123 Main', city: 'LA' }),
        })
      );
    });

    it('should convert dateOfBirth string to Date in upsert', async () => {
      const txMock = {
        user: {
          findUnique: jest.fn().mockResolvedValue({ id: 'u1', userProfile: {} }),
          update: jest.fn(),
        },
        userProfile: { upsert: jest.fn() },
      };
      mockPrisma.$transaction.mockImplementation((cb: any) => cb(txMock));
      mockTracker.trackChanges.mockResolvedValue(undefined);

      await service.updateProfile('u1', { dateOfBirth: '2000-01-01' } as any, hints);

      expect(txMock.userProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: expect.objectContaining({ dateOfBirth: new Date('2000-01-01') }),
        })
      );
    });

    it('should not convert dateOfBirth when undefined', async () => {
      const txMock = {
        user: {
          findUnique: jest.fn().mockResolvedValue({ id: 'u1', userProfile: {} }),
          update: jest.fn(),
        },
        userProfile: { upsert: jest.fn() },
      };
      mockPrisma.$transaction.mockImplementation((cb: any) => cb(txMock));
      mockTracker.trackChanges.mockResolvedValue(undefined);

      await service.updateProfile('u1', { street: '123' } as any, hints);

      expect(txMock.userProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: expect.objectContaining({ dateOfBirth: undefined }),
        })
      );
    });

    it('should call changeTracker.trackChanges with correct args', async () => {
      const oldUser = { id: 'u1', firstName: 'A', userProfile: { street: 'old' } };
      const txMock = {
        user: { findUnique: jest.fn().mockResolvedValue(oldUser), update: jest.fn() },
        userProfile: { upsert: jest.fn() },
      };
      mockPrisma.$transaction.mockImplementation((cb: any) => cb(txMock));
      mockTracker.trackChanges.mockResolvedValue(undefined);

      const dto = { firstName: 'B', street: 'new' } as any;
      await service.updateProfile('u1', dto, hints);

      expect(mockTracker.trackChanges).toHaveBeenCalledWith({
        userId: 'u1',
        oldData: oldUser,
        newData: dto,
        requestHints: hints,
        tx: txMock,
      });
    });
  });

  // ─── getDelegateProfile ──────────────────────────────────────────────

  describe('getDelegateProfile', () => {
    it('should throw NotFoundException if delegate record not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      // The service calls prisma.delegate.findUnique
      const delegateMock = { findUnique: jest.fn().mockResolvedValue(null) };
      // We need to extend the mockPrisma to include delegate
      (mockPrisma as any).delegate = delegateMock;

      await expect(service.getDelegateProfile('u1')).rejects.toThrow(NotFoundException);
    });

    it('should return delegate with full profile if permission is not LIMITED_VIEW', async () => {
      const delegate = {
        userId: 'u1',
        permissionLevel: 'FULL_ACCESS',
        inviter: {
          userProfile: {
            financialAdvisorName: 'FA',
            powerOfAttorneyName: 'POA',
          },
        },
      };
      const delegateMock = { findUnique: jest.fn().mockResolvedValue(delegate) };
      (mockPrisma as any).delegate = delegateMock;

      const result = await service.getDelegateProfile('u1');
      expect(result).toEqual(delegate);
      expect(result.inviter.userProfile).toBeDefined();
      expect(result.inviter.userProfile!.financialAdvisorName).toBe('FA');
    });

    it('should redact sensitive fields if permission is LIMITED_VIEW', async () => {
      const delegate = {
        userId: 'u1',
        permissionLevel: 'LIMITED_VIEW',
        inviter: {
          userProfile: {
            financialAdvisorName: 'FA',
            financialAdvisorPhone: '123',
            financialAdvisorEmail: 'fa@test.com',
            powerOfAttorneyName: 'POA',
            powerOfAttorneyPhone: '456',
            powerOfAttorneyEmail: 'poa@test.com',
            street: '123 St',
          },
        },
      };
      // Clone to avoid mutation affecting the mock return if needed, though here we return a new object reference in service
      const delegateMock = { findUnique: jest.fn().mockResolvedValue(JSON.parse(JSON.stringify(delegate))) };
      (mockPrisma as any).delegate = delegateMock;

      const result = await service.getDelegateProfile('u1');

      expect(result.inviter.userProfile).toBeDefined();
      expect(result.inviter.userProfile!.financialAdvisorName).toBeNull();
      expect(result.inviter.userProfile!.financialAdvisorPhone).toBeNull();
      expect(result.inviter.userProfile!.financialAdvisorEmail).toBeNull();
      expect(result.inviter.userProfile!.powerOfAttorneyName).toBeNull();
      expect(result.inviter.userProfile!.powerOfAttorneyPhone).toBeNull();
      expect(result.inviter.userProfile!.powerOfAttorneyEmail).toBeNull();
      // Other fields should remain
      expect(result.inviter.userProfile!.street).toBe('123 St');
    });
  });
});
