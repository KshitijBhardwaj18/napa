import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { RegisterService } from '../services/register.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommonAuthService } from '../services/common.service';
import { JwtService } from '@nestjs/jwt';
import { AuthenticationMethod } from '@repo/db';
import { RegisterEmailDto, CreatePasswordDto, CreateProfileDto, CreateMFADto } from '../dto/auth.dto';
import * as bcrypt from 'bcrypt';

// Mock config
jest.mock('src/common/config', () => ({
  config: {
    jwt: {
      secret: 'test-secret',
      expiresIn: '1h',
    },
  },
}));

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
}));

describe('RegisterService', () => {
  let service: RegisterService;
  let prismaService: jest.Mocked<PrismaService>;
  let commonService: jest.Mocked<CommonAuthService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    otp: {
      findUnique: jest.fn(),
    },
    userAuth: {
      update: jest.fn(),
    },
  };

  const mockCommonService = {
    generateOtp: jest.fn(),
    verifyOtp: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
    verifyAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: CommonAuthService,
          useValue: mockCommonService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<RegisterService>(RegisterService);
    prismaService = module.get(PrismaService);
    commonService = module.get(CommonAuthService);
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendOtpForEmail', () => {
    it('should throw BadRequestException when agreeToTerms is false', async () => {
      const registerEmailDto: RegisterEmailDto = {
        email: 'test@example.com',
        agreeToTerms: false,
      };

      await expect(service.sendOtpForEmail(registerEmailDto)).rejects.toThrow(BadRequestException);
      await expect(service.sendOtpForEmail(registerEmailDto)).rejects.toThrow(
        'You must agree to the Terms & Conditions and Privacy Policy'
      );
    });

    it('should throw UnauthorizedException when user is already invited as a delegate', async () => {
      const registerEmailDto: RegisterEmailDto = {
        email: 'test@example.com',
        agreeToTerms: true,
      };

      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        delegate: {
          id: 'delegate-id',
        },
        userAuth: null,
      });

      await expect(service.sendOtpForEmail(registerEmailDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user is already registered and verified', async () => {
      const registerEmailDto: RegisterEmailDto = {
        email: 'test@example.com',
        agreeToTerms: true,
      };

      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        delegate: null,
        userAuth: {
          isVerified: true,
        },
      });

      await expect(service.sendOtpForEmail(registerEmailDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should generate OTP successfully when user does not exist', async () => {
      const registerEmailDto: RegisterEmailDto = {
        email: 'test@example.com',
        agreeToTerms: true,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockCommonService.generateOtp.mockResolvedValue(undefined);

      await service.sendOtpForEmail(registerEmailDto);

      expect(mockCommonService.generateOtp).toHaveBeenCalledWith({
        email: 'test@example.com',
        method: AuthenticationMethod.EMAIL,
      });
    });

    it('should generate OTP successfully when user exists but is not verified', async () => {
      const registerEmailDto: RegisterEmailDto = {
        email: 'test@example.com',
        agreeToTerms: true,
      };

      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        delegate: null,
        userAuth: {
          isVerified: false,
        },
      });
      mockCommonService.generateOtp.mockResolvedValue(undefined);

      await service.sendOtpForEmail(registerEmailDto);

      expect(mockCommonService.generateOtp).toHaveBeenCalledWith({
        email: 'test@example.com',
        method: AuthenticationMethod.EMAIL,
      });
    });
  });

  describe('verifyOtpForEmail', () => {
    const mockOtp = {
      id: 'otp-id',
      email: 'test@example.com',
      method: AuthenticationMethod.EMAIL,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should return step "password" when user does not exist', async () => {
      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyOtpForEmail('test@example.com', '123456');

      expect(result.step).toBe('password');
      expect(result.token).toBe('jwt-token');
      expect(result.user).toEqual({
        id: undefined,
        email: undefined,
        firstName: undefined,
        lastName: undefined,
        phoneNumber: undefined,
      });
    });

    it('should return step "password" when user exists but has no passwordHash', async () => {
      const userWithoutPassword = {
        id: 'user-id',
        email: 'test@example.com',
        firstName: null,
        lastName: null,
        phoneNumber: null,
        userAuth: {
          id: 'auth-id',
          passwordHash: null,
        },
      };

      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutPassword);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyOtpForEmail('test@example.com', '123456');

      expect(result.step).toBe('password');
    });

    it('should return step "profile" when password exists but profile is incomplete', async () => {
      const userWithoutProfile = {
        id: 'user-id',
        email: 'test@example.com',
        firstName: null,
        lastName: null,
        phoneNumber: null,
        userAuth: {
          id: 'auth-id',
          passwordHash: 'hashed-password',
        },
      };

      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutProfile);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyOtpForEmail('test@example.com', '123456');

      expect(result.step).toBe('profile');
    });

    it('should return step "profile" when firstName is missing', async () => {
      const userWithoutFirstName = {
        id: 'user-id',
        email: 'test@example.com',
        firstName: null,
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        userAuth: {
          id: 'auth-id',
          passwordHash: 'hashed-password',
        },
      };

      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutFirstName);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyOtpForEmail('test@example.com', '123456');

      expect(result.step).toBe('profile');
    });

    it('should return step "profile" when lastName is missing', async () => {
      const userWithoutLastName = {
        id: 'user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: null,
        phoneNumber: '+1234567890',
        userAuth: {
          id: 'auth-id',
          passwordHash: 'hashed-password',
        },
      };

      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutLastName);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyOtpForEmail('test@example.com', '123456');

      expect(result.step).toBe('profile');
    });

    it('should return step "profile" when phoneNumber is missing', async () => {
      const userWithoutPhone = {
        id: 'user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: null,
        userAuth: {
          id: 'auth-id',
          passwordHash: 'hashed-password',
        },
      };

      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutPhone);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyOtpForEmail('test@example.com', '123456');

      expect(result.step).toBe('profile');
    });

    it('should return step "mfa" when profile exists but MFA is not set', async () => {
      const userWithoutMFA = {
        id: 'user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        userAuth: {
          id: 'auth-id',
          passwordHash: 'hashed-password',
          twoFactorMethod: null,
        },
      };

      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutMFA);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.verifyOtpForEmail('test@example.com', '123456');

      expect(result.step).toBe('mfa');
    });

    it('should throw UnauthorizedException when user is fully registered', async () => {
      const fullyRegisteredUser = {
        id: 'user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        userAuth: {
          id: 'auth-id',
          passwordHash: 'hashed-password',
          twoFactorMethod: AuthenticationMethod.EMAIL,
        },
      };

      mockCommonService.verifyOtp.mockResolvedValue(mockOtp);
      mockPrismaService.user.findUnique.mockResolvedValue(fullyRegisteredUser);

      await expect(service.verifyOtpForEmail('test@example.com', '123456')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('createPassword', () => {
    it('should throw BadRequestException when passwords do not match', async () => {
      const createPasswordDto: CreatePasswordDto = {
        password: 'Password123!',
        confirmPassword: 'DifferentPassword123!',
        token: 'jwt-token',
      };

      await expect(service.createPassword(createPasswordDto)).rejects.toThrow(BadRequestException);
      await expect(service.createPassword(createPasswordDto)).rejects.toThrow('Passwords do not match');
    });

    it('should throw UnauthorizedException when token is invalid', async () => {
      const createPasswordDto: CreatePasswordDto = {
        password: 'Password123!',
        confirmPassword: 'Password123!',
        token: 'invalid-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue(null);

      await expect(service.createPassword(createPasswordDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createPassword(createPasswordDto)).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP is not found', async () => {
      const createPasswordDto: CreatePasswordDto = {
        password: 'Password123!',
        confirmPassword: 'Password123!',
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue(null);

      await expect(service.createPassword(createPasswordDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createPassword(createPasswordDto)).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP has no email', async () => {
      const createPasswordDto: CreatePasswordDto = {
        password: 'Password123!',
        confirmPassword: 'Password123!',
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: null,
      });

      await expect(service.createPassword(createPasswordDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createPassword(createPasswordDto)).rejects.toThrow('Invalid token');
    });

    it('should create password successfully', async () => {
      const createPasswordDto: CreatePasswordDto = {
        password: 'Password123!',
        confirmPassword: 'Password123!',
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
      });
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      mockPrismaService.user.create.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
      });

      const result = await service.createPassword(createPasswordDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('Password123!', 10);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          userAuth: {
            create: {
              passwordHash: 'hashed-password',
              passwordStrength: expect.any(String),
            },
          },
        },
      });
      expect(result).toEqual({ message: 'Password created successfully' });
    });
  });

  describe('createProfile', () => {
    it('should throw UnauthorizedException when token is invalid', async () => {
      const createProfileDto: CreateProfileDto = {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        token: 'invalid-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue(null);

      await expect(service.createProfile(createProfileDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createProfile(createProfileDto)).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP is not found', async () => {
      const createProfileDto: CreateProfileDto = {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue(null);

      await expect(service.createProfile(createProfileDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createProfile(createProfileDto)).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP has no email', async () => {
      const createProfileDto: CreateProfileDto = {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: null,
      });

      await expect(service.createProfile(createProfileDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createProfile(createProfileDto)).rejects.toThrow('Invalid token');
    });

    it('should throw BadRequestException when phone number is already in use', async () => {
      const createProfileDto: CreateProfileDto = {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
      });
      mockPrismaService.user.findFirst.mockResolvedValue({
        id: 'existing-user-id',
        email: 'other@example.com',
        phoneNumber: '+1234567890',
      });

      await expect(service.createProfile(createProfileDto)).rejects.toThrow(BadRequestException);
      await expect(service.createProfile(createProfileDto)).rejects.toThrow('Phone number already in use');
    });

    it('should create profile successfully', async () => {
      const createProfileDto: CreateProfileDto = {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
      });
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.user.update.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
      });

      const result = await service.createProfile(createProfileDto);

      expect(mockPrismaService.user.findFirst).toHaveBeenCalledWith({
        where: { phoneNumber: '+1234567890', email: { not: 'test@example.com' } },
      });
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        data: {
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '+1234567890',
        },
      });
      expect(result).toEqual({ message: 'Profile created successfully' });
    });
  });

  describe('skipMFA', () => {
    it('should throw UnauthorizedException when token is invalid', async () => {
      mockJwtService.verifyAsync.mockResolvedValue(null);

      await expect(service.skipMFA('invalid-token')).rejects.toThrow(UnauthorizedException);
      await expect(service.skipMFA('invalid-token')).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP is not found', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue(null);

      await expect(service.skipMFA('jwt-token')).rejects.toThrow(UnauthorizedException);
      await expect(service.skipMFA('jwt-token')).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP has no email', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: null,
      });

      await expect(service.skipMFA('jwt-token')).rejects.toThrow(UnauthorizedException);
      await expect(service.skipMFA('jwt-token')).rejects.toThrow('Invalid token');
    });

    it('should skip MFA successfully', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
      });
      mockPrismaService.user.update.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
      });

      const result = await service.skipMFA('jwt-token');

      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        data: {
          userAuth: {
            update: {
              isVerified: true,
              twoFactorEnabled: false,
              twoFactorMethod: null,
            },
          },
        },
      });
      expect(result).toEqual({ message: 'MFA skipped successfully' });
    });
  });

  describe('createMFA', () => {
    it('should throw UnauthorizedException when token is invalid', async () => {
      const createMFADto: CreateMFADto = {
        method: AuthenticationMethod.TEXT,
        token: 'invalid-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue(null);

      await expect(service.createMFA(createMFADto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createMFA(createMFADto)).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP is not found', async () => {
      const createMFADto: CreateMFADto = {
        method: AuthenticationMethod.TEXT,
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue(null);

      await expect(service.createMFA(createMFADto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createMFA(createMFADto)).rejects.toThrow('Invalid token');
    });

    it('should throw UnauthorizedException when OTP has no email', async () => {
      const createMFADto: CreateMFADto = {
        method: AuthenticationMethod.TEXT,
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: null,
      });

      await expect(service.createMFA(createMFADto)).rejects.toThrow(UnauthorizedException);
      await expect(service.createMFA(createMFADto)).rejects.toThrow('Invalid token');
    });

    it('should throw BadRequestException when user has no phone number for TEXT method', async () => {
      const createMFADto: CreateMFADto = {
        method: AuthenticationMethod.TEXT,
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
      });
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        phoneNumber: null,
      });

      await expect(service.createMFA(createMFADto)).rejects.toThrow(BadRequestException);
      await expect(service.createMFA(createMFADto)).rejects.toThrow('User does not have a phone number');
    });

    it('should create MFA with TEXT method successfully', async () => {
      const createMFADto: CreateMFADto = {
        method: AuthenticationMethod.TEXT,
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
      });
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        phoneNumber: '+1234567890',
      });
      mockCommonService.generateOtp.mockResolvedValue(undefined);

      const result = await service.createMFA(createMFADto);

      expect(mockCommonService.generateOtp).toHaveBeenCalledWith({
        phone: '+1234567890',
        method: AuthenticationMethod.TEXT,
      });
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
      expect(result).toEqual({ message: 'MFA created successfully' });
    });

    it('should create MFA with EMAIL method successfully', async () => {
      const createMFADto: CreateMFADto = {
        method: AuthenticationMethod.EMAIL,
        token: 'jwt-token',
      };

      mockJwtService.verifyAsync.mockResolvedValue({ id: 'otp-id', email: 'test@example.com' });
      mockPrismaService.otp.findUnique.mockResolvedValue({
        id: 'otp-id',
        email: 'test@example.com',
      });
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
        phoneNumber: '+1234567890',
      });
      mockPrismaService.user.update.mockResolvedValue({
        id: 'user-id',
        email: 'test@example.com',
      });

      const result = await service.createMFA(createMFADto);

      // EMAIL method does not call generateOtp, it directly updates the user
      expect(mockCommonService.generateOtp).not.toHaveBeenCalled();
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        data: {
          userAuth: {
            update: {
              isVerified: true,
              twoFactorEnabled: true,
              twoFactorMethod: AuthenticationMethod.EMAIL,
            },
          },
        },
      });
      expect(result).toEqual({ message: 'MFA created successfully' });
    });
  });
});
