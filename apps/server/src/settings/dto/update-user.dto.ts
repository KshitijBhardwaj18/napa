import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEmail, IsDateString } from 'class-validator';
import { UserProfileUpdateInput } from '@repo/shared-types/types';

export class UpdateUserProfileDto implements UserProfileUpdateInput {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ required: false, description: 'Date of birth in ISO format (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  // Address Info
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  street?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  zipCode?: string;

  // Financial Advisor Info
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  financialAdvisorName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  financialAdvisorPhone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  financialAdvisorEmail?: string;

  // Power of Attorney Info
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  powerOfAttorneyName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  powerOfAttorneyPhone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  powerOfAttorneyEmail?: string;
}
