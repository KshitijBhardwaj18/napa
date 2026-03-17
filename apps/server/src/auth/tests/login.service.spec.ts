import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { LoginService } from '../services/login.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommonAuthService } from '../services/common.service';
import { JwtService } from '@nestjs/jwt';
import { AuthenticationMethod, DelegateStatus, DelegatePermissionLevel, UserRole } from '@repo/db';
import { LoginDto } from '../dto/auth.dto';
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
  compare: jest.fn(),
}));

describe('LoginService', () => {
  let service: LoginService;
  let prismaService: jest.Mocked<PrismaService>;
  let commonService: jest.Mocked<CommonAuthService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
    },
  };

  const mockCommonService = {
    generateOtp: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoginService,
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

    service = module.get<LoginService>(LoginService);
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

  it('should initialize with dependencies injected', () => {
    expect(service).toBeInstanceOf(LoginService);
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).commonAuthService).toBe(mockCommonService);
    expect((service as any).jwtService).toBe(mockJwtService);
  });

  describe('me', () => {
    const mockUser = {
      id: 'user-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '+1234567890',
      createdAt: new Date(),
      updatedAt: new Date(),
      userAuth: {
        id: 'auth-id',
        userId: 'user-id',
        role: UserRole.PRIMARY,
        passwordHash: 'hashed-password',
        twoFactorEnabled: true,
        twoFactorMethod: AuthenticationMethod.EMAIL,
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      delegate: null,
    };

    it('should return user context for valid user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.me('user-id');

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-id', userAuth: { isVerified: true } },
        include: { userAuth: true, delegate: true },
      });
      expect(result).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        role: UserRole.PRIMARY,
        delegate: null,
        twoFactorEnabled: true,
        twoFactorMethod: AuthenticationMethod.EMAIL,
      });
    });

    it('should return user context with null optional fields', async () => {
      const userWithNulls = {
        ...mockUser,
        firstName: null,
        lastName: null,
        phoneNumber: null,
        userAuth: {
          ...mockUser.userAuth,
          twoFactorMethod: null,
        },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWithNulls);

      const result = await service.me('user-id');

      expect(result).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        firstName: null,
        lastName: null,
        phoneNumber: null,
        role: UserRole.PRIMARY,
        delegate: null,
        twoFactorEnabled: true,
        twoFactorMethod: null,
      });
    });

    it('should throw UnauthorizedException when user is not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.me('non-existent-id')).rejects.toThrow(UnauthorizedException);
      await expect(service.me('non-existent-id')).rejects.toThrow('User not found');
    });

    it('should throw UnauthorizedException when userAuth is null', async () => {
      const userWithoutAuth = {
        ...mockUser,
        userAuth: null,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutAuth);

      await expect(service.me('user-id')).rejects.toThrow(UnauthorizedException);
      await expect(service.me('user-id')).rejects.toThrow('User not found');
    });

    it('should throw UnauthorizedException when user is deleted', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.me('user-id')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user is not verified', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.me('user-id')).rejects.toThrow(UnauthorizedException);
    });

    it('should return user context with delegate info for active delegate user', async () => {
      const delegateUser = {
        ...mockUser,
        userAuth: {
          ...mockUser.userAuth,
          role: UserRole.DELEGATE,
        },
        delegate: {
          id: 'delegate-entry-id',
          inviterId: 'inviter-id',
          userId: 'user-id',
          permissionLevel: DelegatePermissionLevel.FULL_VIEW,
          status: DelegateStatus.ACTIVE,
          relationship: 'Family',
          inviteCode: 'invite-code',
          expiresAt: new Date(),
          invitedAt: new Date(),
          registeredAt: null,
          revokedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(delegateUser);

      const result = await service.me('user-id');

      expect(result).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        role: UserRole.DELEGATE,
        delegate: {
          inviterId: 'inviter-id',
          permissionLevel: DelegatePermissionLevel.FULL_VIEW,
        },
        twoFactorEnabled: true,
        twoFactorMethod: AuthenticationMethod.EMAIL,
      });
    });

    it('should throw ForbiddenException when delegate user has no delegate entry', async () => {
      const delegateUser = {
        ...mockUser,
        userAuth: {
          ...mockUser.userAuth,
          role: UserRole.DELEGATE,
        },
        delegate: null,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(delegateUser);

      await expect(service.me('user-id')).rejects.toThrow(ForbiddenException);
      await expect(service.me('user-id')).rejects.toThrow('Delegate not revoked or not active');
    });

    it('should throw ForbiddenException when delegate user status is not active', async () => {
      const delegateUser = {
        ...mockUser,
        userAuth: {
          ...mockUser.userAuth,
          role: UserRole.DELEGATE,
        },
        delegate: {
          id: 'delegate-entry-id',
          inviterId: 'inviter-id',
          userId: 'user-id',
          permissionLevel: DelegatePermissionLevel.FULL_VIEW,
          status: DelegateStatus.REVOKED,
          relationship: 'Family',
          inviteCode: 'invite-code',
          expiresAt: new Date(),
          invitedAt: new Date(),
          registeredAt: null,
          revokedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(delegateUser);

      await expect(service.me('user-id')).rejects.toThrow(ForbiddenException);
      await expect(service.me('user-id')).rejects.toThrow('Delegate not revoked or not active');
    });
  });

  describe('login', () => {
    const mockUser = {
      id: 'user-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '+1234567890',
      createdAt: new Date(),
      updatedAt: new Date(),
      userAuth: {
        id: 'auth-id',
        userId: 'user-id',
        role: UserRole.PRIMARY,
        passwordHash: 'hashed-password',
        twoFactorEnabled: false,
        twoFactorMethod: null,
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };

    it('should login successfully without 2FA', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.login(loginDto);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com', userAuth: { isVerified: true } },
        include: { userAuth: true },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed-password');
      expect(mockJwtService.signAsync).toHaveBeenCalledWith(
        {
          sub: 'user-id',
          id: 'user-id',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '+1234567890',
        },
        {
          secret: 'test-secret',
          expiresIn: '1h',
        }
      );
      expect(result).toEqual({
        token: 'jwt-token',
        need2fa: false,
        method: null,
        user: {
          id: 'user-id',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '+1234567890',
        },
      });
    });

    it('should login with 2FA enabled via EMAIL', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWith2FA = {
        ...mockUser,
        userAuth: {
          ...mockUser.userAuth,
          twoFactorEnabled: true,
          twoFactorMethod: AuthenticationMethod.EMAIL,
        },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWith2FA);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockCommonService.generateOtp.mockResolvedValue(undefined);

      const result = await service.login(loginDto);

      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed-password');
      expect(mockCommonService.generateOtp).toHaveBeenCalledWith({
        email: 'test@example.com',
        method: AuthenticationMethod.EMAIL,
      });
      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
      expect(result).toEqual({
        need2fa: true,
        method: AuthenticationMethod.EMAIL,
        user: {
          id: 'user-id',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '+1234567890',
        },
      });
    });

    it('should login with 2FA enabled via TEXT', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWith2FA = {
        ...mockUser,
        userAuth: {
          ...mockUser.userAuth,
          twoFactorEnabled: true,
          twoFactorMethod: AuthenticationMethod.TEXT,
        },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWith2FA);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockCommonService.generateOtp.mockResolvedValue(undefined);

      const result = await service.login(loginDto);

      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed-password');
      expect(mockCommonService.generateOtp).toHaveBeenCalledWith({
        phone: '+1234567890',
        method: AuthenticationMethod.TEXT,
      });
      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
      expect(result).toEqual({
        need2fa: true,
        method: AuthenticationMethod.TEXT,
        user: {
          id: 'user-id',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '+1234567890',
        },
      });
    });

    it('should handle TEXT 2FA when phoneNumber is null', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWith2FA = {
        ...mockUser,
        phoneNumber: null,
        userAuth: {
          ...mockUser.userAuth,
          twoFactorEnabled: true,
          twoFactorMethod: AuthenticationMethod.TEXT,
        },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWith2FA);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockCommonService.generateOtp.mockResolvedValue(undefined);

      const result = await service.login(loginDto);

      expect(mockCommonService.generateOtp).toHaveBeenCalledWith({
        phone: '',
        method: AuthenticationMethod.TEXT,
      });
      expect(result.need2fa).toBe(true);
    });

    it('should throw BadRequestException when user is not found', async () => {
      const loginDto: LoginDto = {
        email: 'notfound@example.com',
        password: 'password123',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when userAuth is null', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWithoutAuth = {
        ...mockUser,
        userAuth: null,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutAuth);

      await expect(service.login(loginDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when passwordHash is not set', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWithoutPassword = {
        ...mockUser,
        userAuth: {
          ...mockUser.userAuth,
          passwordHash: null,
        },
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWithoutPassword);

      await expect(service.login(loginDto)).rejects.toThrow(BadRequestException);
      await expect(service.login(loginDto)).rejects.toThrow('Password is not set for this user');
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'wrong-password',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(loginDto)).rejects.toThrow('Invalid credentials');
    });

    it('should handle user with null optional fields', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWithNulls = {
        ...mockUser,
        firstName: null,
        lastName: null,
        phoneNumber: null,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(userWithNulls);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.signAsync.mockResolvedValue('jwt-token');

      const result = await service.login(loginDto);

      expect(mockJwtService.signAsync).toHaveBeenCalledWith(
        {
          sub: 'user-id',
          id: 'user-id',
          email: 'test@example.com',
          firstName: null,
          lastName: null,
          phoneNumber: null,
        },
        {
          secret: 'test-secret',
          expiresIn: '1h',
        }
      );
      expect(result.user).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        firstName: null,
        lastName: null,
        phoneNumber: null,
      });
    });
  });
});
