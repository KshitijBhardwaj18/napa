import { AccountSubtype, OwnershipType } from '@repo/db';
import { LiabilityAccountInput } from '@repo/shared-types/types';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PartialType } from '@nestjs/swagger';

export class CreateLiabilityDto implements LiabilityAccountInput {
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
  @IsOptional()
  accountNumber: string;

  @IsNumber()
  @IsNotEmpty()
  currentBalance: number;

  @IsEnum(OwnershipType)
  @IsNotEmpty()
  ownershipType: any;

  @IsString()
  @IsOptional()
  jointAccountHolderName: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  creditLimit: number;

  @IsDateString({}, { message: 'Expiration date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  expirationDate: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  purchaseAPR: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  cashAdvanceAPR: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  cashAdvanceLimit: number;

  @IsDateString({}, { message: 'Next payment due date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  nextPaymentDueDate: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  annualFee: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  lateFee: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  originalLoanAmount: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  annualInterestRate: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  monthlyPayment: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  termInYears: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  propertyValue: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  escrowBalance: number;

  @IsString()
  @IsOptional()
  propertyAddress: string;
}

export class UpdateLiabilityDto extends PartialType(CreateLiabilityDto) {}
