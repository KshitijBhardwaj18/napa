import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AdminAdminUsersQueryDto } from '../dto/admin-users-query.dto';
import { CreateAdminDto, UpdateAdminDto } from '../dto/create-admin.dto';
import { AdminAuditLogCategory, Prisma } from '@repo/db';
import { PaginatedResponseType } from '@repo/shared-types/types';
import { RequestAdmin } from 'src/auth/dto/request-admin.dto';
import { AdminAuditLogEvent, AuditEvents } from 'src/audit-logs/audit-logs.events';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class AdminAdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async findAllAdminUsers(query: AdminAdminUsersQueryDto): Promise<PaginatedResponseType<unknown>> {
    const { search, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.AdminUserWhereInput = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [totalCount, data] = await Promise.all([
      this.prisma.adminUser.count({ where }),
      this.prisma.adminUser.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data,
      totalCount,
      page,
      limit,
    };
  }

  async createAdminUser(dto: CreateAdminDto, admin: RequestAdmin) {
    const existing = await this.prisma.adminUser.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('An admin with this email already exists');
    }

    await this.prisma.adminUser.create({
      data: {
        email: dto.email,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
    });

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Created admin user',
      category: AdminAuditLogCategory.ADMIN_USER_MANAGEMENT,
      metadata: {
        targetAdminEmail: dto.email,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);

    return { message: 'Admin user created successfully' };
  }

  async updateAdminUser(id: string, dto: UpdateAdminDto, admin: RequestAdmin) {
    const existing = await this.prisma.adminUser.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Admin user not found');
    }

    if (dto.email && dto.email !== existing.email) {
      const emailTaken = await this.prisma.adminUser.findUnique({
        where: { email: dto.email },
      });

      if (emailTaken) {
        throw new ConflictException('An admin with this email already exists');
      }
    }

    await this.prisma.adminUser.update({
      where: { id },
      data: {
        ...(dto.firstName !== undefined && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.email !== undefined && { email: dto.email }),
      },
    });

    const email = dto.email ?? existing.email;

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Updated admin user',
      category: AdminAuditLogCategory.ADMIN_USER_MANAGEMENT,
      metadata: {
        targetAdminId: id,
        targetAdminEmail: email,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);

    return {
      message: 'Admin user updated successfully',
      email,
      firstName: dto.firstName ?? existing.firstName,
      lastName: dto.lastName ?? existing.lastName,
    };
  }

  async deleteAdminUser(id: string, admin: RequestAdmin) {
    if (id === admin.id) {
      throw new BadRequestException('You cannot delete your own admin account');
    }

    const existing = await this.prisma.adminUser.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Admin user not found');
    }

    await this.prisma.adminUser.delete({
      where: { id },
    });

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Deleted admin user',
      category: AdminAuditLogCategory.ADMIN_USER_MANAGEMENT,
      metadata: {
        targetAdminId: id,
        targetAdminEmail: existing.email,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);

    return {
      message: 'Admin user deleted successfully',
      email: existing.email,
      firstName: existing.firstName,
      lastName: existing.lastName,
    };
  }
}
