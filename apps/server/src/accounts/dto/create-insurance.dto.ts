import { LifeInsuranceAccountInput } from '@repo/shared-types/types';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PartialType } from '@nestjs/swagger';
import { AccountSubtype, OwnershipType } from '@repo/db';

export class CreateInsuranceDto implements LifeInsuranceAccountInput {
  @IsEnum(AccountSubtype)
  @IsNotEmpty()
  subtype: any;

  @IsString()
  @IsNotEmpty()
  accountName: string;

  @IsString()
  @IsNotEmpty()
  institutionName: string;

  @IsString()
  @IsNotEmpty()
  policyNumber: string;

  @IsEnum(OwnershipType)
  @IsNotEmpty()
  ownershipType: any;

  @IsString()
  @IsOptional()
  beneficiaries: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  coverageAmount: number;

  @IsNumber()
  @IsOptional()
  cashValue: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  monthlyPremium: number;

  @IsDateString({}, { message: 'Policy start date must be a valid date in YYYY-MM-DD format' })
  @IsNotEmpty()
  policyStartDate: string;

  @IsDateString({}, { message: 'Policy end date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  policyEndDate: string;

  @IsDateString({}, { message: 'Last premium payment date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  lastPremiumPaymentDate: string;
}

export class UpdateInsuranceDto extends PartialType(CreateInsuranceDto) {}
