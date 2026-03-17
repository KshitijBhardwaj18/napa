import { IntersectionType } from '@nestjs/swagger';
import { FilterAlertsDto } from './filter-alerts.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';

export class GetAlertsDto extends IntersectionType(FilterAlertsDto, PaginationDto) {}
