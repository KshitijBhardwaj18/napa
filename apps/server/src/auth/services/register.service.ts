import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { config } from 'src/common/config';
import { AuthenticationMethod } from '@repo/db';
import { RegisterStep } from '@repo/shared-types/types';
import { CreateMFADto, CreatePasswordDto, CreateProfileDto, RegisterEmailDto } from '../dto/auth.dto';
import * as bcrypt from 'bcrypt';
import { CommonAuthService } from './common.service';
import { calculatePasswordStrength } from 'src/common/helpers/password.helper';
import { UserDocumentsService } from 'src/users/services/user-documents.service';

@Injectable()
export class RegisterService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly commonAuthService: CommonAuthService,
    private readonly userDocumentsService: UserDocumentsService
  ) {}

  public async sendOtpForEmail(registerEmailDto: RegisterEmailDto) {
    const { email, agreeToTerms } = registerEmailDto;
    if (!agreeToTerms) {
      throw new BadRequestException('You must agree to the Terms & Conditions and Privacy Policy');
    }

    // Check if user is already registered
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        delegate: true,
        userAuth: true,
      },
    });

    // Check if user is already invited as a delegate
    if (user?.delegate) {
      throw new UnauthorizedException('Email already in use');
    }

    if (user && user.userAuth?.isVerified) {
      throw new UnauthorizedException('Email already in use');
    }

    await this.commonAuthService.generateOtp({ email, method: AuthenticationMethod.EMAIL });
  }

  public async verifyOtpForEmail(email: string, otp: string) {
    const verifiedOtp = await this.commonAuthService.verifyOtp({ email, otp, method: AuthenticationMethod.EMAIL });

    // Check if password is already set
    let step: RegisterStep | undefined;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        userAuth: true,
      },
    });
    if (!user?.userAuth?.passwordHash) {
      step = 'password';
    }

    // Check if profile is already set
    else if (!user?.firstName || !user?.lastName || !user?.phoneNumber) {
      step = 'profile';
    }

    // Check if MFA is already set
    else if (!user?.userAuth?.twoFactorMethod) {
      step = 'mfa';
    }

    if (!step) {
      throw new UnauthorizedException('Email already in use');
    }

    // Return JWT token with otp id
    const payload = {
      sub: verifiedOtp.id,
      email: verifiedOtp.email,
      id: verifiedOtp.id,
      method: verifiedOtp.method,
      expiresAt: verifiedOtp.expiresAt,
    };
    const token = await this.jwtService.signAsync(payload, {
      secret: config.jwt.secret,
      expiresIn: config.jwt.expiresIn,
    } as JwtSignOptions);

    return {
      token,
      step,
      user: {
        id: user?.id,
        email: user?.email,
        firstName: user?.firstName,
        lastName: user?.lastName,
        phoneNumber: user?.phoneNumber,
      },
    };
  }

  public async createPassword(createPasswordDto: CreatePasswordDto) {
    const { password, confirmPassword, token } = createPasswordDto;
    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const jwtPayload = await this.jwtService.verifyAsync(token, {
      secret: config.jwt.secret,
    });

    if (!jwtPayload) {
      throw new UnauthorizedException('Invalid token');
    }

    const otp = await this.prisma.otp.findUnique({
      where: { id: jwtPayload.id, email: jwtPayload.email },
    });

    if (!otp || !otp.email) {
      throw new UnauthorizedException('Invalid token');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const passwordStrength = calculatePasswordStrength(password);

    await this.prisma.user.create({
      data: {
        email: otp.email,
        userAuth: {
          create: {
            passwordHash,
            passwordStrength,
          },
        },
      },
    });

    return { message: 'Password created successfully' };
  }

  public async createProfile(createProfileDto: CreateProfileDto) {
    const { firstName, lastName, phoneNumber, token } = createProfileDto;

    const jwtPayload = await this.jwtService.verifyAsync(token, {
      secret: config.jwt.secret,
    });

    if (!jwtPayload) {
      throw new UnauthorizedException('Invalid token');
    }

    const otp = await this.prisma.otp.findUnique({
      where: { id: jwtPayload.id, email: jwtPayload.email },
    });

    if (!otp || !otp.email) {
      throw new UnauthorizedException('Invalid token');
    }

    const user = await this.prisma.user.findFirst({
      where: { phoneNumber, email: { not: otp.email } },
    });
    if (user) {
      throw new BadRequestException('Phone number already in use');
    }

    const updatedUser = await this.prisma.user.update({
      where: { email: otp.email },
      data: {
        firstName,
        lastName,
        phoneNumber,
      },
    });

    await this.prisma.notificationPreferences.upsert({
      where: { userId: updatedUser.id },
      update: {},
      create: {
        userId: updatedUser.id,
      },
    });
    await this.userDocumentsService.acceptDocuments(updatedUser.id);

    return { message: 'Profile created successfully' };
  }

  public async skipMFA(token: string) {
    const jwtPayload = await this.jwtService.verifyAsync(token, {
      secret: config.jwt.secret,
    });

    if (!jwtPayload) {
      throw new UnauthorizedException('Invalid token');
    }

    const otp = await this.prisma.otp.findUnique({
      where: { id: jwtPayload.id, email: jwtPayload.email },
    });

    if (!otp || !otp.email) {
      throw new UnauthorizedException('Invalid token');
    }

    await this.prisma.user.update({
      where: { email: otp.email },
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

    return { message: 'MFA skipped successfully' };
  }

  public async createMFA(createMFADto: CreateMFADto) {
    const { method, token } = createMFADto;

    const jwtPayload = await this.jwtService.verifyAsync(token, {
      secret: config.jwt.secret,
    });

    if (!jwtPayload) {
      throw new UnauthorizedException('Invalid token');
    }

    const otp = await this.prisma.otp.findUnique({
      where: { id: jwtPayload.id, email: jwtPayload.email },
    });

    if (!otp || !otp.email) {
      throw new UnauthorizedException('Invalid token');
    }

    const user = await this.prisma.user.findUnique({
      where: { email: otp.email },
    });

    if (!user?.phoneNumber) {
      throw new BadRequestException('User does not have a phone number');
    }

    if (method === AuthenticationMethod.TEXT) {
      await this.commonAuthService.generateOtp({ phone: user?.phoneNumber, method: AuthenticationMethod.TEXT });
    } else {
      await this.prisma.user.update({
        where: { email: otp.email },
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
    }

    return { message: 'MFA created successfully' };
  }
}
