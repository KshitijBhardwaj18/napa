import { RegisterPasswordInput } from '@repo/shared-types/types';
import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class VerifyPasswordResetOTPDto {
  @IsString()
  @IsNotEmpty({ message: 'OTP is required' })
  @MinLength(6, { message: 'OTP must be 6 digits' })
  otp: string;
}

export class ResetPasswordAfterOTPDto implements RegisterPasswordInput {
  @IsString()
  @IsNotEmpty({ message: 'New password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`])[A-Za-z\d@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`]{8,}$/,
    {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    }
  )
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Please confirm your new password' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`])[A-Za-z\d@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`]{8,}$/,
    {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    }
  )
  confirmPassword: string;

  @IsString()
  @IsNotEmpty({ message: 'Token is required' })
  token: string;
}
