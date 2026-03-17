import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateNotificationPreferencesDto {
  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  textNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  accountUpdateNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  financialAlertNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  monthlyReportNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  permissionChangeNotifications?: boolean;
}
