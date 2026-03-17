import { IsString, IsEnum, IsOptional, IsNumber, IsArray, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

class PlaidWebhookErrorDto {
  @IsString()
  error_code: string;

  @IsString()
  error_message: string;
}

export class PlaidTransactionsWebhookDto {
  @IsEnum(['TRANSACTIONS', 'SYNC'])
  webhook_type: 'TRANSACTIONS' | 'SYNC';
  @IsEnum([
    'SYNC_UPDATES_AVAILABLE',
    'INITIAL_UPDATE',
    'HISTORICAL_UPDATE',
    'DEFAULT_UPDATE',
    'TRANSACTIONS_REMOVED',
    'RECURRING_TRANSACTIONS_UPDATE',
  ])
  webhook_code:
    | 'SYNC_UPDATES_AVAILABLE'
    | 'INITIAL_UPDATE'
    | 'HISTORICAL_UPDATE'
    | 'DEFAULT_UPDATE'
    | 'TRANSACTIONS_REMOVED'
    | 'RECURRING_TRANSACTIONS_UPDATE';

  @IsString()
  item_id: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => PlaidWebhookErrorDto)
  error?: PlaidWebhookErrorDto;

  @IsOptional()
  @IsNumber()
  new_transactions?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  removed_transactions?: string[];

  @IsOptional()
  @IsBoolean()
  initial_update_complete?: boolean;

  @IsOptional()
  @IsBoolean()
  historical_update_complete?: boolean;
}
