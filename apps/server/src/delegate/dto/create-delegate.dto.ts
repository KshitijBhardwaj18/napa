import { IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { DelegateInvitationInput } from '@repo/shared-types/types';
import { DelegatePermissionLevel } from '@repo/db';
import { PartialType } from '@nestjs/swagger';

export class CreateDelegateDto implements DelegateInvitationInput {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.toLowerCase().trim())
  confirmEmail: string;

  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  relationship: string;

  @IsEnum(DelegatePermissionLevel)
  @IsNotEmpty()
  permissionLevel: any;
}

export class UpdateDelegateDto extends PartialType(CreateDelegateDto) {}
