import { Test, TestingModule } from '@nestjs/testing';
import { UserPreferencesService } from '../services/user-preferences.service';
import { PrismaService } from 'src/prisma/prisma.service';

describe('UserPreferencesService', () => {
  let service: UserPreferencesService;
  const mockPrisma = {
    userMetadata: { findUnique: jest.fn(), upsert: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserPreferencesService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get(UserPreferencesService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  describe('getPreferences', () => {
    it('should return user metadata preferences', async () => {
      const prefs = { userId: 'u1', showBalance: true };
      mockPrisma.userMetadata.findUnique.mockResolvedValue(prefs);

      const result = await service.getPreferences('u1');

      expect(mockPrisma.userMetadata.findUnique).toHaveBeenCalledWith({
        where: { userId: 'u1' },
      });
      expect(result).toEqual(prefs);
    });
  });

  describe('updatePreferences', () => {
    it('should upsert and return preferences', async () => {
      const data = { showBalance: false };
      const updated = { userId: 'u1', ...data };
      mockPrisma.userMetadata.upsert.mockResolvedValue(updated);

      const result = await service.updatePreferences('u1', data);

      expect(mockPrisma.userMetadata.upsert).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        update: data,
        create: { userId: 'u1', ...data },
      });
      expect(result).toEqual(updated);
    });
  });
});
