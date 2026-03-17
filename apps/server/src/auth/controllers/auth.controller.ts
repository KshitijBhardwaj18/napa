import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  CreateMFADto,
  CreatePasswordDto,
  CreateProfileDto,
  LoginDto,
  RegisterEmailDto,
  ResetPasswordDto,
  ResetPasswordEmailDto,
  VerifyMFADto,
  VerifyOtpForEmailDto,
  VerifyResetPasswordEmailDto,
} from '../dto/auth.dto';
import { RequestUser } from '../dto/request-user.dto';
import { CurrentUser } from '../decorators/current-user.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { PasswordService, RegisterService, LoginService, CommonAuthService } from '../services';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestHint } from '@repo/shared-types/types';
import { RequestHints } from 'src/common/decorators/request-hint.decorator';

@Controller('/auth')
@ApiTags('Auth')
export class AuthController {
  constructor(
    private readonly loginService: LoginService,
    private readonly registerService: RegisterService,
    private readonly passwordService: PasswordService,
    private readonly commonAuthService: CommonAuthService
  ) {}

  @Post('reset-password/email')
  @ApiOperation({ summary: 'Send reset password email' })
  async resetPasswordEmail(@Body() resetPasswordEmailDto: ResetPasswordEmailDto) {
    return this.passwordService.sendResetPasswordEmail(resetPasswordEmailDto);
  }

  @Post('reset-password/email/verify')
  @ApiOperation({ summary: 'Verify reset password request using token' })
  async verifyResetPasswordEmail(@Body() verifyResetPasswordEmailDto: VerifyResetPasswordEmailDto) {
    return this.passwordService.verifyResetPasswordToken(verifyResetPasswordEmailDto.token);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password using token' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.passwordService.resetPasswordByToken(resetPasswordDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  async login(@Body() loginDto: LoginDto, @RequestHints() location: RequestHint) {
    return this.loginService.login(loginDto, location);
  }

  @Post('mfa/verify')
  @ApiOperation({ summary: 'Verify MFA - Used in login and register steps' })
  async verifyMFA(@Body() verifyMFADto: VerifyMFADto, @RequestHints() location: RequestHint) {
    return this.commonAuthService.verifyMFA(verifyMFADto, location);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user' })
  async me(@CurrentUser() user: RequestUser) {
    return this.loginService.me(user.id);
  }

  @Post('register/email')
  @ApiOperation({ summary: 'Send OTP for email registration' })
  async registerEmail(@Body() registerEmailDto: RegisterEmailDto) {
    return this.registerService.sendOtpForEmail(registerEmailDto);
  }

  @Post('register/email/verify')
  @ApiOperation({ summary: 'Verify OTP for email registration' })
  async verifyOtpForEmail(@Body() verifyOtpForEmailDto: VerifyOtpForEmailDto) {
    return this.registerService.verifyOtpForEmail(verifyOtpForEmailDto.email, verifyOtpForEmailDto.otp);
  }

  @Post('register/password')
  @ApiOperation({ summary: 'Create password for email registration' })
  async createPassword(@Body() createPasswordDto: CreatePasswordDto) {
    return this.registerService.createPassword(createPasswordDto);
  }

  @Post('register/profile')
  @ApiOperation({ summary: 'Create profile for email registration' })
  async createProfile(@Body() createProfileDto: CreateProfileDto) {
    return this.registerService.createProfile(createProfileDto);
  }

  @Post('register/mfa/skip')
  @ApiOperation({ summary: 'Skip MFA for email registration' })
  async skipMFA(@Body() skipMFADto: { token: string }) {
    return this.registerService.skipMFA(skipMFADto.token);
  }

  @Post('register/mfa')
  @ApiOperation({ summary: 'Create MFA in register step' })
  async createMFA(@Body() createMFADto: CreateMFADto) {
    return this.registerService.createMFA(createMFADto);
  }
}
