import { Test, TestingModule } from '@nestjs/testing';
import { AdminUsersService } from '../services/users.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { UserRole } from '@repo/db';

describe('AdminUsersService', () => {
  let service: AdminUsersService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminUsersService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              count: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            delegate: {
              findUnique: jest.fn(),
            },
            userProfile: {
              update: jest.fn(),
            },
            userAuth: {
              update: jest.fn(),
            },
            notificationPreferences: {
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<AdminUsersService>(AdminUsersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('findAllPrimaryUsers', () => {
    it('should return primary users with search and pagination', async () => {
      jest.spyOn(prisma.user, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.user, 'findMany').mockResolvedValue([{ id: '1' }] as never);

      const result = await service.findAllPrimaryUsers({ search: 'John', page: 2, limit: 5 });
      expect(result).toEqual({ data: [{ id: '1' }], totalCount: 1, page: 2, limit: 5 });
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 5, take: 5 }));
    });

    it('should return primary users without search', async () => {
      jest.spyOn(prisma.user, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.user, 'findMany').mockResolvedValue([{ id: '1' }] as never);

      await service.findAllPrimaryUsers({});
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.findMany).toHaveBeenCalled();
    });
  });

  describe('findPrimaryUser', () => {
    it('should return user if primary user found', async () => {
      jest
        .spyOn(prisma.user, 'findUnique')
        .mockResolvedValue({ id: '1', userAuth: { role: UserRole.PRIMARY } } as never);
      const result = await service.findPrimaryUser('1');
      expect(result.id).toEqual('1');
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.findPrimaryUser('1')).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if user is not primary', async () => {
      jest
        .spyOn(prisma.user, 'findUnique')
        .mockResolvedValue({ id: '1', userAuth: { role: UserRole.DELEGATE } } as never);
      await expect(service.findPrimaryUser('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findDelegate', () => {
    it('should return delegate if found', async () => {
      jest.spyOn(prisma.delegate, 'findUnique').mockResolvedValue({ id: '1' } as never);
      const result = await service.findDelegate('1');
      expect(result.id).toEqual('1');
    });

    it('should throw NotFoundException if delegate not found', async () => {
      jest.spyOn(prisma.delegate, 'findUnique').mockResolvedValue(null);
      await expect(service.findDelegate('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateUserDetails', () => {
    it('should update user details successfully', async () => {
      jest.spyOn(prisma.user, 'update').mockResolvedValue(null as never);
      const result = await service.updateUserDetails('1', {
        firstName: 'Test',
        lastName: 'L',
        email: 'e@e.com',
        phoneNumber: '123',
      });
      expect(result.message).toEqual('User details updated successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { firstName: 'Test', lastName: 'L', email: 'e@e.com', phoneNumber: '123' },
      });
    });
  });

  describe('updateUserProfile', () => {
    it('should update user profile successfully', async () => {
      jest.spyOn(prisma.userProfile, 'update').mockResolvedValue(null as never);
      const result = await service.updateUserProfile('1', {
        dateOfBirth: '2000-01-01',
        street: 'Street',
        city: 'C',
        state: 'S',
        zipCode: 'Z',
        financialAdvisorName: 'F',
        financialAdvisorPhone: '1',
        financialAdvisorEmail: 'e',
        powerOfAttorneyName: 'P',
        powerOfAttorneyPhone: '2',
        powerOfAttorneyEmail: 'e2',
      });
      expect(result.message).toEqual('Profile updated successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: '1' },
        data: expect.objectContaining({
          street: 'Street',
          city: 'C',
          state: 'S',
          zipCode: 'Z',
          financialAdvisorName: 'F',
          financialAdvisorPhone: '1',
          financialAdvisorEmail: 'e',
          powerOfAttorneyName: 'P',
          powerOfAttorneyPhone: '2',
          powerOfAttorneyEmail: 'e2',
          dateOfBirth: new Date('2000-01-01'),
        }),
      });
    });

    it('should handle null dateOfBirth in user profile', async () => {
      jest.spyOn(prisma.userProfile, 'update').mockResolvedValue(null as never);
      const result = await service.updateUserProfile('1', { dateOfBirth: '' });
      expect(result.message).toEqual('Profile updated successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.userProfile.update).toHaveBeenCalledWith({
        where: { userId: '1' },
        data: expect.objectContaining({ dateOfBirth: null }),
      });
    });
  });

  describe('updateUserSecurity', () => {
    it('should update user security successfully', async () => {
      jest.spyOn(prisma.userAuth, 'update').mockResolvedValue(null as never);
      const result = await service.updateUserSecurity('1', { twoFactorMethod: 'EMAIL' as never });
      expect(result.message).toEqual('Security updated successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.userAuth.update).toHaveBeenCalledWith({
        where: { userId: '1' },
        data: { twoFactorMethod: 'EMAIL', twoFactorEnabled: true },
      });
    });
  });

  describe('updateUserPreferences', () => {
    it('should update user preferences successfully', async () => {
      jest.spyOn(prisma.notificationPreferences, 'update').mockResolvedValue(null as never);
      const result = await service.updateUserPreferences('1', {
        emailNotifications: true,
        textNotifications: false,
        securityAlertNotifications: true,
        monthlyReportNotifications: false,
      });
      expect(result.message).toEqual('Preferences updated successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.notificationPreferences.update).toHaveBeenCalledWith({
        where: { userId: '1' },
        data: {
          emailNotifications: true,
          textNotifications: false,
          securityAlertNotifications: true,
          monthlyReportNotifications: false,
        },
      });
    });
  });
});
