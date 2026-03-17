import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { AlertType } from '@repo/db';

export class ResolveAlertDto {
  @IsString()
  @IsNotEmpty()
  notes: string;

  @IsEnum(AlertType)
  alertType: AlertType;
}
