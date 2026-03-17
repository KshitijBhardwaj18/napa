import { Test, TestingModule } from '@nestjs/testing';
import { NotificationPreferencesService } from '../services/notification-preferences.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { DelegatePermissionLevel, UserRole } from '@repo/db';
import { ForbiddenException } from '@nestjs/common';

describe('NotificationPreferencesService', () => {
  let service: NotificationPreferencesService;

  const mockPrisma = {
    notificationPreferences: { findUnique: jest.fn(), upsert: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationPreferencesService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get(NotificationPreferencesService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  describe('getPreferences', () => {
    it('should return preferences for user', async () => {
      const prefs = { userId: 'u1', emailAlerts: true };
      mockPrisma.notificationPreferences.findUnique.mockResolvedValue(prefs);

      expect(await service.getPreferences('u1')).toEqual(prefs);
      expect(mockPrisma.notificationPreferences.findUnique).toHaveBeenCalledWith({ where: { userId: 'u1' } });
    });
  });

  describe('updatePreferences', () => {
    it('should update preferences for basic user', async () => {
      const data = { emailNotifications: true };
      mockPrisma.notificationPreferences.upsert.mockResolvedValue(data);

      const result = await service.updatePreferences('user1', data);
      expect(result).toEqual(data);
    });

    it('should throw ForbiddenException if LIMITED_VIEW delegate tries to update restricted fields', async () => {
      const data = { accountUpdateNotifications: true };
      await expect(
        service.updatePreferences('user1', data, UserRole.DELEGATE, DelegatePermissionLevel.LIMITED_VIEW)
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow LIMITED_VIEW delegate to update allowed fields', async () => {
      const data = { emailNotifications: true };
      mockPrisma.notificationPreferences.upsert.mockResolvedValue(data);

      const result = await service.updatePreferences(
        'user1',
        data,
        UserRole.DELEGATE,
        DelegatePermissionLevel.LIMITED_VIEW
      );
      expect(result).toEqual(data);
    });

    it('should throw ForbiddenException if PRIMARY user tries to update permissionChangeNotifications', async () => {
      const data = { permissionChangeNotifications: true };
      await expect(service.updatePreferences('user1', data, UserRole.PRIMARY)).rejects.toThrow(ForbiddenException);
    });

    it('should allow PRIMARY user to update other fields', async () => {
      const data = { emailNotifications: true };
      mockPrisma.notificationPreferences.upsert.mockResolvedValue(data);

      const result = await service.updatePreferences('user1', data, UserRole.PRIMARY);
      expect(result).toEqual(data);
    });
  });
});
