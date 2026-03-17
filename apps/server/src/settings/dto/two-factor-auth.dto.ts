import { IsEnum, IsNotEmpty, IsString, Length } from 'class-validator';
import { AuthenticationMethod } from '@repo/db';
import { Verify2FAActivationInput } from '@repo/shared-types/types';

export class SendActivationOTPDto {
  @IsEnum(AuthenticationMethod)
  @IsNotEmpty({ message: 'Authentication method is required' })
  method: any;
}

export class Verify2FAActivationDto implements Verify2FAActivationInput {
  @IsString()
  @IsNotEmpty({ message: 'OTP is required' })
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  otp: string;

  @IsEnum(AuthenticationMethod)
  @IsNotEmpty({ message: 'Authentication method is required' })
  method: any;
}
