import { IntersectionType } from '@nestjs/swagger';
import { FilterTransactionsDto } from './filter-transactions.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';

export class GetTransactionsDto extends IntersectionType(FilterTransactionsDto, PaginationDto) {}
