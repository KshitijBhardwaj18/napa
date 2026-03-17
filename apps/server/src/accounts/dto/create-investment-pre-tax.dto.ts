import { AccountSubtype, OwnershipType } from '@repo/db';
import { InvestmentPreTaxAccountInput } from '@repo/shared-types/types';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PartialType } from '@nestjs/swagger';

export class CreateInvestmentPreTaxDto implements InvestmentPreTaxAccountInput {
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
  rmdStatus: any;

  @IsEnum(OwnershipType)
  @IsNotEmpty()
  ownershipType: any;

  @IsString()
  @IsOptional()
  beneficiaries: string;

  @IsString()
  @IsOptional()
  employerOrPlanSponsor: string;

  @IsString()
  @IsOptional()
  vestingStatus: any;

  @IsDateString({}, { message: 'Last contribution date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  lastContributionDate: string;

  @IsString()
  @IsOptional()
  contributionType: any;

  @IsNumber()
  @IsOptional()
  @Min(0)
  annualEmployerMatchRate: number;

  @IsString()
  @IsOptional()
  employerMatchRate: any;

  @IsNumber()
  @IsOptional()
  @Min(0)
  annualContributionLimit: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  currentYearContributons: number;

  @IsDateString({}, { message: 'Expected retirement date must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  expectedRetirementDate: string;

  @IsString()
  @IsOptional()
  vestingSchedule: string;

  @IsString()
  @IsOptional()
  penaltyExemptionEligibility: any;

  @IsNumber()
  @IsOptional()
  @Min(0)
  employerContributionRate: any;

  @IsDateString({}, { message: 'Contribution deadlines must be a valid date in YYYY-MM-DD format' })
  @IsOptional()
  contributionDeadlines: string;
}

export class UpdateInvestmentPreTaxDto extends PartialType(CreateInvestmentPreTaxDto) {}
