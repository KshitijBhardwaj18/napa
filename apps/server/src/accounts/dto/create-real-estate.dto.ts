import { AccountSubtype, OwnershipType } from '@repo/db';
import { RealEstateAccountInput } from '@repo/shared-types/types';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PartialType } from '@nestjs/swagger';

export class CreateRealEstateDto implements RealEstateAccountInput {
  @IsEnum(AccountSubtype)
  @IsNotEmpty()
  subtype: any;

  @IsEnum(OwnershipType)
  @IsNotEmpty()
  ownershipType: any;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  purchasePrice: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  currentValue: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  annualPropertyTaxes: number;

  @IsNumber()
  @IsOptional()
  annualHOAFees: number;

  @IsDateString({}, { message: 'Purchase date must be a valid date in YYYY-MM-DD format' })
  @IsNotEmpty()
  purchaseDate: string;

  @IsDateString({}, { message: 'Last appraisal date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  lastAppraisalDate: string;

  @IsString()
  @IsOptional()
  propertyAddress: string;

  @IsString()
  @IsOptional()
  tenantName: string;

  @IsNumber()
  @IsOptional()
  monthlyRent: number;

  @IsDateString({}, { message: 'Lease start date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  leaseStartDate: string;

  @IsDateString({}, { message: 'Lease end date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  leaseEndDate: string;

  @IsNumber()
  @IsOptional()
  annualManagementFee: number;
}

export class UpdateRealEstateDto extends PartialType(CreateRealEstateDto) {}
