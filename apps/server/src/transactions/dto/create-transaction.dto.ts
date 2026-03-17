import { CreateTransactionInput } from '@repo/shared-types/types';
import { IsString, IsNotEmpty, IsNumber, IsOptional, IsDateString, IsUUID, Matches } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateTransactionDto implements CreateTransactionInput {
  @IsUUID()
  @IsNotEmpty()
  accountId: string;

  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @IsDateString()
  @IsNotEmpty()
  date: string;

  @IsString()
  @IsOptional()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Time must be in HH:mm format (24-hour)',
  })
  time?: string;

  @IsString()
  @IsNotEmpty()
  merchantName: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsNotEmpty()
  paymentChannel: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase().replace(/\s+/g, '_') : value))
  @IsString()
  @IsOptional()
  category: string;
}
