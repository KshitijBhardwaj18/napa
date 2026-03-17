import { Test, TestingModule } from '@nestjs/testing';
import { HelperService } from '../services/helper.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('HelperService', () => {
  let service: HelperService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HelperService,
        {
          provide: PrismaService,
          useValue: {
            delegate: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<HelperService>(HelperService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('resolveDelegateUserId', () => {
    it('should return userId if delegate is found', async () => {
      (prisma.delegate.findUnique as jest.Mock).mockResolvedValue({ userId: 'user-1' });
      const result = await service.resolveDelegateUserId('delegate-1');
      expect(result).toBe('user-1');
    });

    it('should throw NotFoundException if delegate is not found', async () => {
      (prisma.delegate.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.resolveDelegateUserId('delegate-1')).rejects.toThrow(NotFoundException);
    });
  });
});
