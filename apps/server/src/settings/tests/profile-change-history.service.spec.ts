import { Test, TestingModule } from '@nestjs/testing';
import { ProfileChangeTrackerService } from '../services/profile-change-history.service';
import { PrismaService } from 'src/prisma/prisma.service';

describe('ProfileChangeTrackerService', () => {
  let service: ProfileChangeTrackerService;

  const mockPrisma = {
    profileChangeHistory: { create: jest.fn(), findMany: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProfileChangeTrackerService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get(ProfileChangeTrackerService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  // ─── trackChanges ────────────────────────────────────────────────────

  describe('trackChanges', () => {
    const hints = { city: 'NYC', state: 'NY', country: 'US' } as any;

    it('should not create a record when no fields changed', async () => {
      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: 'A' },
        requestHints: hints,
      });

      expect(mockPrisma.profileChangeHistory.create).not.toHaveBeenCalled();
    });

    it('should not create a record when newData key is not in fieldNames', async () => {
      await service.trackChanges({
        userId: 'u1',
        oldData: {},
        newData: { unknownField: 'x' },
        requestHints: hints,
      });

      expect(mockPrisma.profileChangeHistory.create).not.toHaveBeenCalled();
    });

    it('should create a record when a tracked field has changed', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: 'B' },
        requestHints: hints,
      });

      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalledWith({
        data: {
          userId: 'u1',
          activity: {
            fieldsChanged: ['First Name'],
            location: 'NYC, NY, US',
          },
        },
      });
    });

    it('should use "Unknown" location when requestHints are empty', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: 'B' },
        requestHints: {} as any,
      });

      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ activity: expect.objectContaining({ location: 'Unknown' }) }),
        })
      );
    });

    it('should use tx client when provided', async () => {
      const txMock = { profileChangeHistory: { create: jest.fn().mockResolvedValue({}) } };

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: 'B' },
        requestHints: hints,
        tx: txMock as any,
      });

      expect(txMock.profileChangeHistory.create).toHaveBeenCalled();
      expect(mockPrisma.profileChangeHistory.create).not.toHaveBeenCalled();
    });

    it('should handle dateOfBirth from userProfile in oldData', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { userProfile: { dateOfBirth: new Date('2000-01-01') } } as any,
        newData: { dateOfBirth: '1999-01-01' },
        requestHints: hints,
      });

      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ activity: expect.objectContaining({ fieldsChanged: ['Date of Birth'] }) }),
        })
      );
    });

    it('should handle null userProfile fields via nullish coalescing', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { userProfile: null } as any,
        newData: { street: '123 Main' },
        requestHints: hints,
      });

      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });
  });

  // ─── getChangeHistory ────────────────────────────────────────────────

  describe('getChangeHistory', () => {
    it('should return sorted history records', async () => {
      const records = [{ id: '1', activity: {}, createdAt: new Date() }];
      mockPrisma.profileChangeHistory.findMany.mockResolvedValue(records);

      const result = await service.getChangeHistory('u1');

      expect(result).toEqual(records);
      expect(mockPrisma.profileChangeHistory.findMany).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        orderBy: { createdAt: 'desc' },
        select: { id: true, activity: true, createdAt: true },
      });
    });
  });

  // ─── normalizeValue (private, tested via trackChanges) ───────────────

  describe('normalizeValue edge cases', () => {
    it('should detect change with Date old value', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { userProfile: { dateOfBirth: new Date('2000-01-01') } } as any,
        newData: { dateOfBirth: '1999-06-15' },
        requestHints: { city: 'X' } as any,
      });

      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });

    it('should handle number values via normalizeValue', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: 42 as any },
        requestHints: { city: 'X' } as any,
      });
      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });

    it('should handle boolean values via normalizeValue', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: true as any },
        requestHints: { city: 'X' } as any,
      });
      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });

    it('should handle bigint values via normalizeValue', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: BigInt(99) as any },
        requestHints: { city: 'X' } as any,
      });
      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });

    it('should handle object values via normalizeValue', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: { nested: true } as any },
        requestHints: { city: 'X' } as any,
      });
      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });

    it('should return empty string for symbol values (fallback)', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: Symbol('test') as any },
        requestHints: { city: 'X' } as any,
      });
      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });

    it('should handle Date values via normalizeValue', async () => {
      mockPrisma.profileChangeHistory.create.mockResolvedValue({});

      await service.trackChanges({
        userId: 'u1',
        oldData: { firstName: 'A' },
        newData: { firstName: new Date('2020-01-01') as any },
        requestHints: { city: 'X' } as any,
      });
      expect(mockPrisma.profileChangeHistory.create).toHaveBeenCalled();
    });
  });
});
