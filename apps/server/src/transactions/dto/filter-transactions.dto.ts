import { AccountTransactionFiltersInput } from '@repo/shared-types/types';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

function transformValues(value: string | string[]): string[] | undefined {
  if (!value) return undefined;
  const values = Array.isArray(value) ? value : [value];
  return values.map((v: string) => v.trim().replace(/\s+/g, '_'));
}

export class FilterTransactionsDto implements AccountTransactionFiltersInput {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => transformValues(value))
  categories?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => transformValues(value))
  accountTypes?: string[];

  @IsOptional()
  @IsString()
  searchQuery?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  minAmount?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  maxAmount?: number;

  @IsOptional()
  @IsString()
  fromDate?: string;

  @IsOptional()
  @IsString()
  toDate?: string;
}
