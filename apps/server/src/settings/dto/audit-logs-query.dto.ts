import { IsDateString, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { IntersectionType } from '@nestjs/swagger';
import { AuditLogsQueryInput } from '@repo/shared-types/types';

export class AuditLogsFilterDto implements AuditLogsQueryInput {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class AuditLogsQueryDto extends IntersectionType(AuditLogsFilterDto, PaginationDto) {}
