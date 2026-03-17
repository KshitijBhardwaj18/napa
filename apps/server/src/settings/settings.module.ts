import { Module } from '@nestjs/common';
import { SettingsController } from './settings.controller';
import { ProfileSettingsService } from './services/profile-settings.service';
import { ProfileChangeTrackerService } from './services/profile-change-history.service';
import { NotificationPreferencesService } from './services/notification-preferences.service';
import { PhoneChangeService } from './services/phone-change.service';
import { PasswordChangeService } from './services/password-change.service';
import { AuthModule } from 'src/auth/auth.module';
import { TwoFactorAuthService } from './services/two-factor-auth.service';
import { UserDeletionService } from './services/user-deletion.service';

@Module({
  imports: [AuthModule],
  controllers: [SettingsController],
  providers: [
    ProfileSettingsService,
    ProfileChangeTrackerService,
    NotificationPreferencesService,
    PhoneChangeService,
    PasswordChangeService,
    TwoFactorAuthService,
    UserDeletionService,
  ],
  exports: [],
})
export class SettingsModule {}
