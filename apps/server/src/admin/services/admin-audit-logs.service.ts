import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@repo/db';
import { PaginatedResponseType } from '@repo/shared-types/types';
import { AuditLogsQueryDto } from 'src/settings/dto/audit-logs-query.dto';

@Injectable()
export class AdminAuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAdminAuditLogs(query: AuditLogsQueryDto): Promise<PaginatedResponseType<unknown>> {
    const { page = 1, limit = 20, search, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.AdminAuditLogWhereInput = {};

    const andConditions: Prisma.AdminAuditLogWhereInput[] = [];

    if (search) {
      const searchTerms = search.trim().split(/\s+/);

      const searchFilter: Prisma.AdminAuditLogWhereInput = {
        OR: [
          {
            activity: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            AND: searchTerms.map((term) => ({
              admin: {
                OR: [
                  { firstName: { contains: term, mode: 'insensitive' } },
                  { lastName: { contains: term, mode: 'insensitive' } },
                  { email: { contains: term, mode: 'insensitive' } },
                ],
              },
            })),
          },
        ],
      };

      andConditions.push(searchFilter);
    }

    if (startDate) {
      andConditions.push({ createdAt: { gte: new Date(startDate) } });
    }

    if (endDate) {
      andConditions.push({ createdAt: { lte: new Date(endDate) } });
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    const [totalCount, data] = await Promise.all([
      this.prisma.adminAuditLog.count({ where }),
      this.prisma.adminAuditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          admin: true,
        },
      }),
    ]);

    return {
      data,
      totalCount,
      page,
      limit,
    };
  }
}
