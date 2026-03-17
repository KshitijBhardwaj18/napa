import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';
import { PartialType } from '@nestjs/swagger';
import { CreateAdminInput } from '@repo/shared-types/types';
import { Transform } from 'class-transformer';

export const EMAIL_DOMAIN_REGEX = /^[^@]+@(napamoney\.ai|heizen\.(tech|work))$/i;

export class CreateAdminDto implements CreateAdminInput {
  @IsNotEmpty()
  @IsEmail()
  @Matches(EMAIL_DOMAIN_REGEX, {
    message: 'Email must be from napamoney or heizen domains',
  })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsNotEmpty()
  @IsString()
  firstName: string;

  @IsNotEmpty()
  @IsString()
  lastName: string;
}

export class UpdateAdminDto extends PartialType(CreateAdminDto) {}
