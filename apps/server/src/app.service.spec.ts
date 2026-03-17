import { Test, TestingModule } from '@nestjs/testing';
import { AppService } from './app.service';

describe('AppService', () => {
  let service: AppService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppService],
    }).compile();

    service = module.get<AppService>(AppService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should be an instance of AppService', () => {
    expect(service).toBeInstanceOf(AppService);
  });

  it('should create instance with constructor', () => {
    const directService = new AppService();
    expect(directService).toBeDefined();
    expect(directService).toBeInstanceOf(AppService);
  });

  describe('healthCheck', () => {
    it('should return "Server is up and healthy"', () => {
      const result = service.healthCheck();
      expect(result).toBe('Server is up and healthy');
    });

    it('should always return the same message', () => {
      const result1 = service.healthCheck();
      const result2 = service.healthCheck();
      const result3 = service.healthCheck();

      expect(result1).toBe('Server is up and healthy');
      expect(result2).toBe('Server is up and healthy');
      expect(result3).toBe('Server is up and healthy');
    });

    it('should return a string', () => {
      const result = service.healthCheck();
      expect(typeof result).toBe('string');
    });

    it('should return a non-empty string', () => {
      const result = service.healthCheck();
      expect(result.length).toBeGreaterThan(0);
    });
  });
});
