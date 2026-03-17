import { Body, Controller, Get, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProfileSettingsService } from './services/profile-settings.service';
import { ProfileChangeTrackerService } from './services/profile-change-history.service';
import { NotificationPreferencesService } from './services/notification-preferences.service';
import { PhoneChangeService } from './services/phone-change.service';
import { PasswordChangeService } from './services/password-change.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';
import { RequestUser, RequestAuthContext } from '../auth/dto/request-user.dto';
import { UpdateUserProfileDto } from './dto/update-user.dto';
import { UpdateNotificationPreferencesDto } from './dto/notification-preferences.dto';
import { VerifyPasswordDto, ValidatePhoneDto, VerifyPhoneChangeDto } from './dto/phone-change.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { VerifyPasswordResetOTPDto, ResetPasswordAfterOTPDto } from './dto/password-reset.dto';
import { RequestHints } from '../common/decorators/request-hint.decorator';
import { AccountContextGuard } from '../auth/guards/account-context.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequestHint } from '@repo/shared-types/types';
import { UserRole } from '@repo/db';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { TwoFactorAuthService } from './services/two-factor-auth.service';
import { SendActivationOTPDto, Verify2FAActivationDto } from './dto/two-factor-auth.dto';
import { UserDeletionService } from './services/user-deletion.service';
import { ValidatePasswordDto, VerifyUserDeletionOTPDto } from './dto/user-deletion.dto';
import { AuditLogsQueryDto } from './dto/audit-logs-query.dto';

@ApiTags('Settings')
@Controller('settings')
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
@ApiBearerAuth()
export class SettingsController {
  constructor(
    private readonly profileSettingsService: ProfileSettingsService,
    private readonly changeTrackerService: ProfileChangeTrackerService,
    private readonly notificationPreferencesService: NotificationPreferencesService,
    private readonly phoneChangeService: PhoneChangeService,
    private readonly passwordChangeService: PasswordChangeService,
    private readonly twoFactorAuthService: TwoFactorAuthService,
    private readonly userDeletionService: UserDeletionService
  ) {}

  @Get('profile')
  @RequirePermissions({ role: UserRole.PRIMARY })
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser() user: RequestUser) {
    return this.profileSettingsService.getProfile(user.id);
  }

  @Get('delegate-profile')
  @RequirePermissions({ role: UserRole.DELEGATE })
  @ApiOperation({ summary: 'Get profile for delegate view' })
  async getDelegateProfile(@CurrentUser() user: RequestUser) {
    return this.profileSettingsService.getDelegateProfile(user.id);
  }

  @Patch('profile')
  @RequirePermissions({ role: UserRole.PRIMARY })
  @ApiOperation({ summary: 'Update current user profile' })
  async updateProfile(
    @CurrentUser() user: RequestUser,
    @Body() data: UpdateUserProfileDto,
    @RequestHints() requestHints: RequestHint,
    @CurrentAccount() account: RequestAuthContext
  ) {
    return this.profileSettingsService.updateProfile(user.id, data, requestHints, account.ownerUserId);
  }

  @Get('profile/change-history')
  @RequirePermissions({ role: UserRole.PRIMARY })
  @ApiOperation({ summary: 'Get profile change history' })
  async getChangeHistory(@CurrentUser() user: RequestUser) {
    return this.changeTrackerService.getChangeHistory(user.id);
  }

  @Get('notification-preferences')
  @ApiOperation({ summary: 'Get notification preferences' })
  async getNotificationPreferences(@CurrentUser() user: RequestUser) {
    return this.notificationPreferencesService.getPreferences(user.id);
  }

  @Patch('notification-preferences')
  @ApiOperation({ summary: 'Update notification preferences' })
  async updateNotificationPreferences(
    @CurrentUser() user: RequestUser,
    @Body() data: UpdateNotificationPreferencesDto,
    @CurrentAccount() account: RequestAuthContext,
    @RequestHints() location: RequestHint
  ) {
    return this.notificationPreferencesService.updatePreferences(
      user.id,
      data,
      account.role,
      account.permissionLevel,
      account.ownerUserId,
      location
    );
  }

  // Phone change related endpoints
  @Post('phone/change/verify-password')
  @ApiOperation({ summary: 'Verify password for phone change' })
  async verifyPasswordForPhoneChange(@CurrentUser() user: RequestUser, @Body() dto: VerifyPasswordDto) {
    return this.phoneChangeService.verifyPassword(user.id, dto.password);
  }

  @Post('phone/change/validate')
  @ApiOperation({ summary: 'Validate new phone number for phone change' })
  async validatePhoneForChange(@CurrentUser() user: RequestUser, @Body() dto: ValidatePhoneDto) {
    return this.phoneChangeService.validateNewPhone(user.id, dto.newPhoneNumber);
  }

  @Post('phone/change/verify')
  @ApiOperation({ summary: 'Verify OTP and complete phone number change' })
  async verifyPhoneChange(
    @CurrentUser() user: RequestUser,
    @Body() dto: VerifyPhoneChangeDto,
    @RequestHints() requestHints: RequestHint,
    @CurrentAccount() account: RequestAuthContext
  ) {
    return this.phoneChangeService.verifyAndUpdatePhone(
      user.id,
      dto.otp,
      dto.newPhoneNumber,
      requestHints,
      account.ownerUserId
    );
  }

  // Password change related endpoints
  @Post('password/change')
  @ApiOperation({ summary: 'Change user password' })
  async changePassword(
    @CurrentUser() user: RequestUser,
    @Body() dto: ChangePasswordDto,
    @CurrentAccount() account: RequestAuthContext,
    @RequestHints() location: RequestHint
  ) {
    return this.passwordChangeService.changePassword(user.id, dto, account.ownerUserId, location);
  }

  // Password reset related endpoints
  @Post('password/reset/otp')
  @ApiOperation({ summary: 'Send OTP for password reset' })
  async sendPasswordResetOTP(@CurrentUser() user: RequestUser) {
    return this.passwordChangeService.sendPasswordResetOTP(user.id);
  }

  @Post('password/reset/otp/verify')
  @ApiOperation({ summary: 'Verify OTP for password reset' })
  async verifyPasswordResetOTP(@CurrentUser() user: RequestUser, @Body() dto: VerifyPasswordResetOTPDto) {
    return this.passwordChangeService.verifyPasswordResetOTP(user.id, dto.otp);
  }

  @Post('password/reset/complete')
  @ApiOperation({ summary: 'Reset password after OTP verification' })
  async resetPasswordAfterOTP(
    @CurrentUser() user: RequestUser,
    @Body() dto: ResetPasswordAfterOTPDto,
    @CurrentAccount() account: RequestAuthContext,
    @RequestHints() location: RequestHint
  ) {
    return this.passwordChangeService.resetPasswordAfterOTP(user.id, dto, account.ownerUserId, location);
  }

  // 2fa related endpoints
  @Get('2fa/status')
  @ApiOperation({ summary: 'Get 2FA status' })
  async get2FAStatus(@CurrentUser() user: RequestUser) {
    return this.twoFactorAuthService.get2FAStatus(user.id);
  }

  @Post('2fa/toggle')
  @RequirePermissions({ role: UserRole.PRIMARY })
  @ApiOperation({ summary: 'Enable or disable 2FA' })
  async toggle2FA(
    @CurrentUser() user: RequestUser,
    @CurrentAccount() account: RequestAuthContext,
    @RequestHints() location: RequestHint
  ) {
    return this.twoFactorAuthService.toggle2FA(user.id, account.ownerUserId, location);
  }

  @Post('2fa/send-activation-otp')
  @ApiOperation({ summary: 'Send OTP to activate 2FA method' })
  async sendActivationOTP(@CurrentUser() user: RequestUser, @Body() dto: SendActivationOTPDto) {
    return this.twoFactorAuthService.sendActivationOTP(user.id, dto.method);
  }

  @Post('2fa/verify-activation')
  @ApiOperation({ summary: 'Verify OTP and activate 2FA method' })
  async verifyAndActivate2FA(
    @CurrentUser() user: RequestUser,
    @Body() dto: Verify2FAActivationDto,
    @CurrentAccount() account: RequestAuthContext,
    @RequestHints() location: RequestHint
  ) {
    return this.twoFactorAuthService.verifyAndActivate2FAMethod(user.id, dto, account.ownerUserId, location);
  }

  @Post('user/delete/verify-password')
  @ApiOperation({ summary: 'Verify password and send OTP for account deletion' })
  async verifyPasswordAndSendOTP(@CurrentUser() user: RequestUser, @Body() dto: ValidatePasswordDto) {
    return this.userDeletionService.verifyPasswordAndSendOTP(user.id, dto);
  }

  @Post('user/delete/verify-otp')
  @ApiOperation({ summary: 'Verify OTP for account deletion' })
  async verifyDeletionOTP(
    @CurrentUser() user: RequestUser,
    @Body() dto: VerifyUserDeletionOTPDto,
    @RequestHints() location: RequestHint
  ) {
    return this.userDeletionService.verifyDeletionOTP(user.id, dto, location);
  }

  @Get('audit-logs')
  @RequirePermissions({ role: UserRole.PRIMARY })
  @ApiOperation({ summary: 'Get audit logs for the current user' })
  async getAuditLogs(@CurrentUser() user: RequestUser, @Query() query: AuditLogsQueryDto) {
    return this.profileSettingsService.getAuditLogs(user.id, query);
  }
}
