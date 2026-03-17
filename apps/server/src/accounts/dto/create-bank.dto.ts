import { AccountSubtype, OwnershipType } from '@repo/db';
import { BankAccountInput } from '@repo/shared-types/types';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Min,
} from 'class-validator';
import { PartialType } from '@nestjs/swagger';

export class CreateBankAccountDto implements BankAccountInput {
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
  @IsOptional()
  @Matches(/^\d{9}$/, {
    message: 'Routing number must be exactly 9 digits',
  })
  institutionRoutingNumber: string;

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
  interestRate: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minimumBalance: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  lowBalanceFee: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  monthlyFee: number;

  @IsDateString({}, { message: 'Maturity date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  maturityDate: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  termInMonths: number;

  @IsBoolean()
  @IsOptional()
  autoRenewal: boolean;
}

export class UpdateBankAccountDto extends PartialType(CreateBankAccountDto) {}
