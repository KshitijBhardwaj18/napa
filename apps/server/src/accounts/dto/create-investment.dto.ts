import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { InvestmentAccountInput } from '@repo/shared-types/types';
import { AccountSubtype, OwnershipType } from '@repo/db';
import { PartialType } from '@nestjs/swagger';

export class CreateInvestmentDto implements InvestmentAccountInput {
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

  @IsString()
  @IsNotEmpty()
  accountHolderName: string;

  @IsEnum(OwnershipType)
  @IsNotEmpty()
  ownershipType: any;

  @IsString()
  @IsOptional()
  jointAccountHolderName: string;

  @IsString()
  @IsOptional()
  beneficiaries: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  yearToDateReturn: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  managementFee: number;
}

export class UpdateInvestmentDto extends PartialType(CreateInvestmentDto) {}
