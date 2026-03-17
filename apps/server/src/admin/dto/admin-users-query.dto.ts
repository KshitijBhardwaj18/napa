import { IntersectionType } from '@nestjs/swagger';
import { SearchDto } from './users-query.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';

export class AdminAdminUsersQueryDto extends IntersectionType(SearchDto, PaginationDto) {}
