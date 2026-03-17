import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';
import { ChangePasswordInput } from '@repo/shared-types/types';

export class ChangePasswordDto implements ChangePasswordInput {
  @IsString()
  @IsNotEmpty({ message: 'Current password is required' })
  currentPassword: string;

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
  newPassword: string;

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
}
