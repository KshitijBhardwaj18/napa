import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticationMethod } from '@repo/db';
import { CommonAuthService } from './common.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { config } from 'src/common/config';

@Injectable()
export class AdminLoginService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly commonAuthService: CommonAuthService
  ) {}

  async sendOtp(email: string) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { email },
    });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    await this.commonAuthService.generateOtp({
      email,
      method: AuthenticationMethod.EMAIL,
    });

    return { message: 'OTP sent to email' };
  }

  async verifyOtp(email: string, otp: string) {
    await this.commonAuthService.verifyOtp({
      email,
      otp,
      method: AuthenticationMethod.EMAIL,
    });

    const admin = await this.prisma.adminUser.findUnique({
      where: { email },
    });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    const payload = {
      sub: admin.id,
      id: admin.id,
      email: admin.email,
      firstName: admin.firstName,
      lastName: admin.lastName,
    };

    const token = await this.jwtService.signAsync(payload, {
      secret: config.jwt.secret,
      expiresIn: config.jwt.expiresIn,
    } as JwtSignOptions);

    return {
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
      },
    };
  }

  async me(adminId: string) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { id: adminId },
    });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    return {
      id: admin.id,
      email: admin.email,
      firstName: admin.firstName,
      lastName: admin.lastName,
    };
  }
}
