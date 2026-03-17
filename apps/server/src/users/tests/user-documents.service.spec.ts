import { Test, TestingModule } from '@nestjs/testing';
import { UserDocumentsService } from '../services/user-documents.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { DocumentType } from '@repo/db';

describe('UserDocumentsService', () => {
  let service: UserDocumentsService;
  const mockPrisma = {
    userMetadata: { findUnique: jest.fn(), upsert: jest.fn() },
    documentVersion: { findFirst: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserDocumentsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get(UserDocumentsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  describe('getDocumentsStatus', () => {
    it('should return hasAcceptedDocuments true when metadata matches latest', async () => {
      const latest = { id: 'v1' };
      mockPrisma.userMetadata.findUnique.mockResolvedValue({
        acceptedPrivacyVersionId: 'v1',
        acceptedTermsVersionId: 'v1',
      });
      mockPrisma.documentVersion.findFirst.mockResolvedValueOnce(latest).mockResolvedValueOnce(latest);

      const result = await service.getDocumentsStatus('u1');

      expect(result).toEqual({ hasAcceptedDocuments: true });
    });

    it('should return hasAcceptedDocuments false when only terms version matches', async () => {
      mockPrisma.userMetadata.findUnique.mockResolvedValue({
        acceptedPrivacyVersionId: 'old-privacy',
        acceptedTermsVersionId: 't1',
      });
      mockPrisma.documentVersion.findFirst
        .mockResolvedValueOnce({ id: 'new-privacy' })
        .mockResolvedValueOnce({ id: 't1' });

      const result = await service.getDocumentsStatus('u1');

      expect(result).toEqual({ hasAcceptedDocuments: false });
    });

    it('should return hasAcceptedDocuments false when no metadata or version mismatch', async () => {
      mockPrisma.userMetadata.findUnique.mockResolvedValue(null);
      mockPrisma.documentVersion.findFirst.mockResolvedValueOnce({ id: 'v1' }).mockResolvedValueOnce({ id: 'v2' });

      const result = await service.getDocumentsStatus('u1');

      expect(result).toEqual({ hasAcceptedDocuments: false });
    });
  });

  describe('acceptDocuments', () => {
    it('should upsert userMetadata with latest version ids', async () => {
      const privacy = { id: 'p1' };
      const terms = { id: 't1' };
      mockPrisma.documentVersion.findFirst.mockResolvedValueOnce(privacy).mockResolvedValueOnce(terms);
      mockPrisma.userMetadata.upsert.mockResolvedValue({});

      const result = await service.acceptDocuments('u1');

      expect(mockPrisma.userMetadata.upsert).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        update: {
          acceptedPrivacyVersionId: 'p1',
          acceptedTermsVersionId: 't1',
          documentsAcceptedAt: expect.any(Date),
        },
        create: {
          userId: 'u1',
          acceptedPrivacyVersionId: 'p1',
          acceptedTermsVersionId: 't1',
          documentsAcceptedAt: expect.any(Date),
        },
      });
      expect(result).toEqual({ message: 'Documents accepted successfully' });
    });
  });
});
