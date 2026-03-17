import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { IntersectionType } from '@nestjs/swagger';

export class SearchDto {
  @IsOptional()
  @IsString()
  search?: string;
}

export class AdminUsersQueryDto extends IntersectionType(SearchDto, PaginationDto) {}
