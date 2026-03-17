import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { RiskLevel } from '@repo/db';

export class FilterAlertsDto {
  @IsOptional()
  @IsEnum(RiskLevel)
  riskLevel?: RiskLevel;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isResolved?: boolean;
}
