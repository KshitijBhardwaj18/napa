import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { AuthenticationMethod } from '@repo/db';
import {
  AdminUpdatePreferencesInput,
  AdminUpdateSecurityInput,
  AdminUpdateUserDetailsInput,
} from '@repo/shared-types/types';

export class AdminUpdateUserDetailsDto implements AdminUpdateUserDetailsInput {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsNotEmpty()
  @IsString()
  email: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;
}

export class AdminUpdateSecurityDto implements AdminUpdateSecurityInput {
  @IsNotEmpty()
  @IsEnum(AuthenticationMethod)
  twoFactorMethod: any;
}

export class AdminUpdatePreferencesDto implements AdminUpdatePreferencesInput {
  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  textNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  financialAlertNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  monthlyReportNotifications?: boolean;
}
