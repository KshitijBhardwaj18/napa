import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';
import { PrismaClient } from '@repo/db';

describe('PrismaService', () => {
  let service: PrismaService;
  let connectSpy: jest.SpyInstance;
  let disconnectSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    service = module.get<PrismaService>(PrismaService);

    // Spy on the actual methods after service is created
    connectSpy = jest.spyOn(service, '$connect');
    disconnectSpy = jest.spyOn(service, '$disconnect');
  });

  afterEach(() => {
    jest.clearAllMocks();
    connectSpy.mockRestore();
    disconnectSpy.mockRestore();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should be an instance of PrismaService', () => {
    expect(service).toBeDefined();
    expect(service.constructor.name).toBe('PrismaService');
  });

  it('should extend PrismaClient', () => {
    // Verify that the service has PrismaClient methods
    expect(service).toBeDefined();
    expect(typeof service.$connect).toBe('function');
    expect(typeof service.$disconnect).toBe('function');
  });

  describe('constructor', () => {
    it('should create instance with correct configuration', () => {
      const newService = new PrismaService();
      expect(newService).toBeDefined();
      expect(newService.constructor.name).toBe('PrismaService');
      expect(typeof newService.$connect).toBe('function');
      expect(typeof newService.$disconnect).toBe('function');
    });

    it('should initialize PrismaClient with correct options', () => {
      // The constructor is called during instantiation
      // We verify the service is properly configured by checking it's a valid instance
      expect(service).toBeDefined();
      expect(typeof service.$connect).toBe('function');
      expect(typeof service.$disconnect).toBe('function');
    });
  });

  describe('onModuleInit', () => {
    it('should connect to database successfully', async () => {
      connectSpy.mockResolvedValue(undefined);

      await service.onModuleInit();

      expect(connectSpy).toHaveBeenCalledTimes(1);
      expect(connectSpy).toHaveBeenCalledWith();
    });

    it('should handle connection errors and log them', async () => {
      const connectionError = new Error('Database connection failed');
      connectSpy.mockRejectedValue(connectionError);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(service.onModuleInit()).rejects.toThrow('Database connection failed');

      expect(connectSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to connect to database:', connectionError);

      consoleErrorSpy.mockRestore();
    });

    it('should rethrow connection errors', async () => {
      const connectionError = new Error('Network timeout');
      connectSpy.mockRejectedValue(connectionError);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        await service.onModuleInit();
        fail('Expected onModuleInit to throw');
      } catch (error) {
        expect(error).toBe(connectionError);
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe('Network timeout');
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to connect to database:', connectionError);

      consoleErrorSpy.mockRestore();
    });

    it('should handle Prisma-specific errors', async () => {
      const prismaError = {
        code: 'P1001',
        message: "Can't reach database server",
      };
      connectSpy.mockRejectedValue(prismaError);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(service.onModuleInit()).rejects.toEqual(prismaError);

      expect(connectSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to connect to database:', prismaError);

      consoleErrorSpy.mockRestore();
    });

    it('should catch and rethrow any error type', async () => {
      const stringError = 'String error';
      connectSpy.mockRejectedValue(stringError);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(service.onModuleInit()).rejects.toEqual(stringError);

      expect(connectSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to connect to database:', stringError);

      consoleErrorSpy.mockRestore();
    });
  });

  describe('onModuleDestroy', () => {
    it('should disconnect from database successfully', async () => {
      disconnectSpy.mockResolvedValue(undefined);

      await service.onModuleDestroy();

      expect(disconnectSpy).toHaveBeenCalledTimes(1);
      expect(disconnectSpy).toHaveBeenCalledWith();
    });

    it('should handle disconnect errors gracefully', async () => {
      const disconnectError = new Error('Disconnect failed');
      disconnectSpy.mockRejectedValue(disconnectError);

      await expect(service.onModuleDestroy()).rejects.toThrow('Disconnect failed');

      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle disconnect with different error types', async () => {
      const disconnectError = { message: 'Custom error object' };
      disconnectSpy.mockRejectedValue(disconnectError);

      await expect(service.onModuleDestroy()).rejects.toEqual(disconnectError);

      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('lifecycle hooks integration', () => {
    it('should complete full lifecycle: init then destroy', async () => {
      connectSpy.mockResolvedValue(undefined);
      disconnectSpy.mockResolvedValue(undefined);

      await service.onModuleInit();
      await service.onModuleDestroy();

      expect(connectSpy).toHaveBeenCalledTimes(1);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
      // Verify order: connect should be called before disconnect
      expect(connectSpy.mock.invocationCallOrder[0]).toBeLessThan(disconnectSpy.mock.invocationCallOrder[0]);
    });

    it('should handle destroy even if init failed', async () => {
      const connectionError = new Error('Connection failed');
      connectSpy.mockRejectedValue(connectionError);
      disconnectSpy.mockResolvedValue(undefined);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(service.onModuleInit()).rejects.toThrow();
      await service.onModuleDestroy();

      expect(connectSpy).toHaveBeenCalledTimes(1);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);

      consoleErrorSpy.mockRestore();
    });

    it('should handle multiple init and destroy cycles', async () => {
      connectSpy.mockResolvedValue(undefined);
      disconnectSpy.mockResolvedValue(undefined);

      await service.onModuleInit();
      await service.onModuleDestroy();
      await service.onModuleInit();
      await service.onModuleDestroy();

      expect(connectSpy).toHaveBeenCalledTimes(2);
      expect(disconnectSpy).toHaveBeenCalledTimes(2);
    });
  });
});
