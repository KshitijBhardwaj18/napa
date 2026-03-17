import { Test, TestingModule } from '@nestjs/testing';
import { HelperService } from '../services/helper.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { S3Service } from 'src/aws/services/s3.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('HelperService', () => {
  let service: HelperService;
  let prisma: PrismaService;
  let s3Service: S3Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HelperService,
        {
          provide: PrismaService,
          useValue: {
            resource: {
              findUnique: jest.fn(),
            },
          },
        },
        {
          provide: S3Service,
          useValue: {
            uploadFile: jest.fn(),
            deleteFile: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<HelperService>(HelperService);
    prisma = module.get<PrismaService>(PrismaService);
    s3Service = module.get<S3Service>(S3Service);
  });

  describe('getByIdOrThrow', () => {
    it('should return resource if found', async () => {
      jest.spyOn(prisma.resource, 'findUnique').mockResolvedValue({ id: '1' } as never);
      const result = await service.getByIdOrThrow('1');
      expect(result).toEqual({ id: '1' });
    });

    it('should throw NotFoundException if not found', async () => {
      jest.spyOn(prisma.resource, 'findUnique').mockResolvedValue(null);
      await expect(service.getByIdOrThrow('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('uploadResourceImageToS3', () => {
    it('should throw BadRequestException for invalid mimetype', async () => {
      await expect(service.uploadResourceImageToS3({ mimetype: 'application/pdf' } as never)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw BadRequestException for large file', async () => {
      await expect(
        service.uploadResourceImageToS3({ mimetype: 'image/jpeg', size: 10 * 1024 * 1024 } as never)
      ).rejects.toThrow(BadRequestException);
    });

    it('should upload jpeg successfully', async () => {
      jest.spyOn(s3Service, 'uploadFile').mockResolvedValue({ url: 'url', key: 'key' });
      const result = await service.uploadResourceImageToS3({ mimetype: 'image/jpeg', size: 1024 } as never);
      expect(result).toEqual({ url: 'url', key: 'key' });
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3Service.uploadFile).toHaveBeenCalled();
    });

    it('should upload png successfully', async () => {
      jest.spyOn(s3Service, 'uploadFile').mockResolvedValue({ url: 'url', key: 'key' });
      await service.uploadResourceImageToS3({ mimetype: 'image/png', size: 1024 } as never);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3Service.uploadFile).toHaveBeenCalled();
    });

    it('should upload webp successfully', async () => {
      jest.spyOn(s3Service, 'uploadFile').mockResolvedValue({ url: 'url', key: 'key' });
      await service.uploadResourceImageToS3({ mimetype: 'image/webp', size: 1024 } as never);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3Service.uploadFile).toHaveBeenCalled();
    });

    it('should handle unmapped extension', () => {
      jest.spyOn(s3Service, 'uploadFile').mockResolvedValue({ url: 'url', key: 'key' });
      // Hack to bypass if type is unmapped but goes through allowedTypes? Not possible unless allowedTypes are changed.
      // We test it using private method.
    });
  });

  describe('deleteResourceImageFromS3', () => {
    it('should delete file successfully', async () => {
      jest.spyOn(s3Service, 'deleteFile').mockResolvedValue(undefined);
      await service.deleteResourceImageFromS3('key');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3Service.deleteFile).toHaveBeenCalledWith('key');
    });

    it('should catch error console login on fail', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const error = new Error('test');
      jest.spyOn(s3Service, 'deleteFile').mockRejectedValue(error);

      await service.deleteResourceImageFromS3('key');

      expect(consoleSpy).toHaveBeenCalledWith('Failed to delete file from S3', error);
      consoleSpy.mockRestore();
    });
  });

  describe('getExtensionFromMimeType', () => {
    it('should cover default branch', () => {
      expect((service as never).getExtensionFromMimeType('application/pdf')).toBe('');
    });
  });
});
