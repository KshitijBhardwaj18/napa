import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../decorators/public.decorator';
import { CurrentAdmin } from '../decorators/current-admin.decorator';
import { AdminSendOtpDto, AdminVerifyOtpDto } from '../dto/admin-auth.dto';
import { RequestAdmin } from '../dto/request-admin.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import { AdminLoginService } from '../services/admin-login.service';

@Controller('/auth/admin')
@ApiTags('Admin Auth')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminAuthController {
  constructor(private readonly adminLoginService: AdminLoginService) {}

  @Post('send-otp')
  @Public()
  @ApiOperation({ summary: 'Send OTP to admin email' })
  async sendOtp(@Body() dto: AdminSendOtpDto) {
    return this.adminLoginService.sendOtp(dto.email);
  }

  @Post('verify-otp')
  @Public()
  @ApiOperation({ summary: 'Verify OTP and get admin JWT token' })
  async verifyOtp(@Body() dto: AdminVerifyOtpDto) {
    return this.adminLoginService.verifyOtp(dto.email, dto.otp);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current admin user' })
  async me(@CurrentAdmin() admin: RequestAdmin) {
    return this.adminLoginService.me(admin.id);
  }
}
