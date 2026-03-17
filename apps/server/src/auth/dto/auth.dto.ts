import { AuthenticationMethod } from '@repo/db';
import {
  LoginInput,
  RegisterEmailInput,
  RegisterPasswordInput,
  RegisterProfileInput,
  RegisterVerifyInput,
  ResetPasswordEmailInput,
  ResetPasswordInput,
} from '@repo/shared-types/types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterEmailDto implements RegisterEmailInput {
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsBoolean()
  @IsNotEmpty()
  agreeToTerms: boolean;
}

export class VerifyOtpForEmailDto extends RegisterEmailDto implements RegisterVerifyInput {
  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class CreatePasswordDto implements RegisterPasswordInput {
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`])[A-Za-z\d@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`]{8,}$/,
    {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    }
  )
  password: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`])[A-Za-z\d@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`]{8,}$/,
    {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    }
  )
  confirmPassword: string;

  @IsString()
  @IsNotEmpty()
  token: string;
}

export class CreateProfileDto implements RegisterProfileInput {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  token: string;
}

export class CreateMFADto {
  @IsString()
  @IsNotEmpty()
  @IsEnum(AuthenticationMethod)
  method: any;

  @IsString()
  @IsNotEmpty()
  token: string;
}

export class VerifyMFADto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  @IsEnum(AuthenticationMethod)
  method: any;

  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;
}

export class LoginDto implements LoginInput {
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

export class ResetPasswordEmailDto implements ResetPasswordEmailInput {
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;
}

export class VerifyResetPasswordEmailDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class ResetPasswordDto implements ResetPasswordInput {
  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  confirmPassword: string;

  @IsString()
  @IsNotEmpty()
  token: string;
}
