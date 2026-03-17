import { IsDateString, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

export enum PeriodGranularity {
  MONTH = 'month',
  WEEK = 'week',
}

export class PeriodQueryDto {
  @IsDateString()
  @IsNotEmpty()
  fromDate: string;

  @IsDateString()
  @IsNotEmpty()
  toDate: string;

  @IsOptional()
  @IsEnum(PeriodGranularity)
  granularity?: PeriodGranularity;
}
