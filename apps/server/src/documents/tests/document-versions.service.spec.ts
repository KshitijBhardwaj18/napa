import { Test, TestingModule } from '@nestjs/testing';
import { DocumentVersionsService } from '../services/document-versions.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { DocumentType } from '@repo/db';

describe('DocumentVersionsService', () => {
  let service: DocumentVersionsService;
  const mockPrisma = {
    documentVersion: { findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn((cb) => cb(mockTx)),
  };
  const mockTx = {
    documentVersion: { findFirst: jest.fn(), create: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DocumentVersionsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get(DocumentVersionsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  describe('create', () => {
    it('should create first version when none exist', async () => {
      mockTx.documentVersion.findFirst.mockResolvedValue(null);
      mockTx.documentVersion.create.mockResolvedValue({});

      const result = await service.create({
        documentType: DocumentType.PRIVACY_POLICY,
        effectiveDate: '2025-01-01',
      });

      expect(mockPrisma.$transaction).toHaveBeenCalled();
      expect(mockTx.documentVersion.findFirst).toHaveBeenCalledWith({
        where: { documentType: DocumentType.PRIVACY_POLICY },
        orderBy: { version: 'desc' },
      });
      expect(mockTx.documentVersion.create).toHaveBeenCalledWith({
        data: {
          documentType: DocumentType.PRIVACY_POLICY,
          version: 1,
          effectiveDate: new Date('2025-01-01'),
        },
      });
      expect(result).toEqual({ message: 'Document version created successfully' });
    });

    it('should create next version when latest exists', async () => {
      mockTx.documentVersion.findFirst.mockResolvedValue({ version: 3 });
      mockTx.documentVersion.create.mockResolvedValue({});

      await service.create({
        documentType: DocumentType.TERMS_AND_CONDITIONS,
        effectiveDate: '2025-02-01',
      });

      expect(mockTx.documentVersion.create).toHaveBeenCalledWith({
        data: {
          documentType: DocumentType.TERMS_AND_CONDITIONS,
          version: 4,
          effectiveDate: new Date('2025-02-01'),
        },
      });
    });
  });

  describe('findAll', () => {
    it('should return all versions when no documentType', async () => {
      const versions = [{ id: '1', version: 1 }];
      mockPrisma.documentVersion.findMany.mockResolvedValue(versions);

      const result = await service.findAll();

      expect(mockPrisma.documentVersion.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: [{ createdAt: 'desc' }],
      });
      expect(result).toEqual(versions);
    });

    it('should filter by documentType when provided', async () => {
      const versions = [{ id: '1', version: 1 }];
      mockPrisma.documentVersion.findMany.mockResolvedValue(versions);

      const result = await service.findAll(DocumentType.PRIVACY_POLICY);

      expect(mockPrisma.documentVersion.findMany).toHaveBeenCalledWith({
        where: { documentType: DocumentType.PRIVACY_POLICY },
        orderBy: [{ createdAt: 'desc' }],
      });
      expect(result).toEqual(versions);
    });
  });
});
