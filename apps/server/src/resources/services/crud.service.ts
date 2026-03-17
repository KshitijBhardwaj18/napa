import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateResourceDto, UpdateResourceDto } from '../dto/create-resource.dto';
import { HelperService } from './helper.service';
import { RequestAdmin } from 'src/auth/dto/request-admin.dto';
import { AdminAuditLogEvent, AuditEvents } from 'src/audit-logs/audit-logs.events';
import { AdminAuditLogCategory } from '@repo/db';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class CrudService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async getAllResources() {
    const resources = await this.prisma.resource.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    return resources;
  }

  async createResource(dto: CreateResourceDto, admin: RequestAdmin, image?: Express.Multer.File) {
    let imageUrl: string | undefined;
    let imageKey: string | undefined;

    if (image) {
      const uploadResult = await this.helperService.uploadResourceImageToS3(image);
      imageUrl = uploadResult.url;
      imageKey = uploadResult.key;
    }

    await this.prisma.resource.create({
      data: {
        ...dto,
        imageUrl,
        imageKey,
      },
    });

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Created resource',
      category: AdminAuditLogCategory.RESOURCE_MANAGEMENT,
      metadata: {
        resourceTitle: dto.title,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return { message: 'Resource created successfully' };
  }

  async updateResource(resourceId: string, dto: UpdateResourceDto, admin: RequestAdmin, image?: Express.Multer.File) {
    const existingResource = await this.helperService.getByIdOrThrow(resourceId);

    let imageUrl: string | undefined;
    let imageKey: string | undefined;

    if (image) {
      const uploadResult = await this.helperService.uploadResourceImageToS3(image);
      imageUrl = uploadResult.url;
      imageKey = uploadResult.key;

      if (existingResource.imageKey) {
        await this.helperService.deleteResourceImageFromS3(existingResource.imageKey);
      }
    }

    await this.prisma.resource.update({
      where: { id: resourceId },
      data: {
        ...dto,
        ...(imageUrl !== undefined && { imageUrl }),
        ...(imageKey !== undefined && { imageKey }),
      },
    });

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Updated resource',
      category: AdminAuditLogCategory.RESOURCE_MANAGEMENT,
      metadata: {
        resourceId,
        resourceTitle: dto.title,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return { message: 'Resource updated successfully' };
  }

  async deleteResource(resourceId: string, admin: RequestAdmin) {
    const existingResource = await this.helperService.getByIdOrThrow(resourceId);
    if (existingResource.imageKey) {
      await this.helperService.deleteResourceImageFromS3(existingResource.imageKey);
    }
    await this.prisma.resource.delete({ where: { id: resourceId } });

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Deleted resource',
      category: AdminAuditLogCategory.RESOURCE_MANAGEMENT,
      metadata: {
        resourceId,
        resourceTitle: existingResource.title,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return { message: 'Resource deleted successfully' };
  }
}
