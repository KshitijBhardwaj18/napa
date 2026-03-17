import { ValidatePasswordInput, VerifyUserDeletionOTPInput } from '@repo/shared-types/types';
import { IsOptional, IsString, MaxLength, Length, IsNotEmpty } from 'class-validator';
export class ValidatePasswordDto implements ValidatePasswordInput {
  @IsString()
  password: string;
}

export class VerifyUserDeletionOTPDto implements VerifyUserDeletionOTPInput {
  @IsString()
  @Length(6, 6)
  otp: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;

  @IsString()
  @IsNotEmpty()
  token: string;
}
