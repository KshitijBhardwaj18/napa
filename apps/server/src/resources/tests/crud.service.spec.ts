import { Test, TestingModule } from '@nestjs/testing';
import { CrudService } from '../services/crud.service';
import { PrismaService } from '../../prisma/prisma.service';
import { HelperService } from '../services/helper.service';

describe('CrudService', () => {
  let service: CrudService;
  let prisma: PrismaService;
  let helperService: HelperService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CrudService,
        {
          provide: PrismaService,
          useValue: {
            resource: {
              findMany: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        {
          provide: HelperService,
          useValue: {
            uploadResourceImageToS3: jest.fn(),
            getByIdOrThrow: jest.fn(),
            deleteResourceImageFromS3: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CrudService>(CrudService);
    prisma = module.get<PrismaService>(PrismaService);
    helperService = module.get<HelperService>(HelperService);
  });

  describe('getAllResources', () => {
    it('should return all resources', async () => {
      jest.spyOn(prisma.resource, 'findMany').mockResolvedValue([{ id: '1' }] as never);
      const result = await service.getAllResources();
      expect(result).toEqual([{ id: '1' }]);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.resource.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: 'desc' } });
    });
  });

  describe('createResource', () => {
    it('should create resource without image', async () => {
      jest.spyOn(prisma.resource, 'create').mockResolvedValue(null as never);
      const result = await service.createResource({ title: 'Test' } as never);
      expect(result.message).toEqual('Resource created successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.resource.create).toHaveBeenCalledWith({
        data: { title: 'Test', imageUrl: undefined, imageKey: undefined },
      });
    });

    it('should create resource with image', async () => {
      jest.spyOn(prisma.resource, 'create').mockResolvedValue(null as never);
      jest.spyOn(helperService, 'uploadResourceImageToS3').mockResolvedValue({ url: 'url', key: 'key' });
      const result = await service.createResource({ title: 'Test' } as never, {} as never);
      expect(result.message).toEqual('Resource created successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.resource.create).toHaveBeenCalledWith({
        data: { title: 'Test', imageUrl: 'url', imageKey: 'key' },
      });
    });
  });

  describe('updateResource', () => {
    it('should update resource without image', async () => {
      jest.spyOn(helperService, 'getByIdOrThrow').mockResolvedValue({ id: '1' } as never);
      jest.spyOn(prisma.resource, 'update').mockResolvedValue(null as never);
      const result = await service.updateResource('1', { title: 'Updated' } as never);
      expect(result.message).toEqual('Resource updated successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.resource.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { title: 'Updated' },
      });
    });

    it('should update resource with image', async () => {
      jest.spyOn(helperService, 'getByIdOrThrow').mockResolvedValue({ id: '1', imageKey: 'oldKey' } as never);
      jest.spyOn(helperService, 'uploadResourceImageToS3').mockResolvedValue({ url: 'newUrl', key: 'newKey' });
      jest.spyOn(helperService, 'deleteResourceImageFromS3').mockResolvedValue(undefined as never);
      jest.spyOn(prisma.resource, 'update').mockResolvedValue(null as never);

      const result = await service.updateResource('1', { title: 'Updated' } as never, {} as never);

      expect(result.message).toEqual('Resource updated successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(helperService.deleteResourceImageFromS3).toHaveBeenCalledWith('oldKey');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.resource.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { title: 'Updated', imageUrl: 'newUrl', imageKey: 'newKey' },
      });
    });

    it('should update resource with image, old image key missing', async () => {
      jest.spyOn(helperService, 'getByIdOrThrow').mockResolvedValue({ id: '1' } as never);
      jest.spyOn(helperService, 'uploadResourceImageToS3').mockResolvedValue({ url: 'newUrl', key: 'newKey' });
      jest.spyOn(prisma.resource, 'update').mockResolvedValue(null as never);

      await service.updateResource('1', { title: 'Updated' } as never, {} as never);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(helperService.deleteResourceImageFromS3).not.toHaveBeenCalled();
    });
  });

  describe('deleteResource', () => {
    it('should delete resource and its image', async () => {
      jest.spyOn(helperService, 'getByIdOrThrow').mockResolvedValue({ id: '1', imageKey: 'key' } as never);
      jest.spyOn(helperService, 'deleteResourceImageFromS3').mockResolvedValue(undefined as never);
      jest.spyOn(prisma.resource, 'delete').mockResolvedValue(null as never);

      const result = await service.deleteResource('1');
      expect(result.message).toEqual('Resource deleted successfully');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(helperService.deleteResourceImageFromS3).toHaveBeenCalledWith('key');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(prisma.resource.delete).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should delete resource without image', async () => {
      jest.spyOn(helperService, 'getByIdOrThrow').mockResolvedValue({ id: '1' } as never);
      jest.spyOn(prisma.resource, 'delete').mockResolvedValue(null as never);

      await service.deleteResource('1');
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(helperService.deleteResourceImageFromS3).not.toHaveBeenCalled();
    });
  });
});
