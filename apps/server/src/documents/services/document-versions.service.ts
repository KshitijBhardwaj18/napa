import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AdminAuditLogCategory, DocumentType, Prisma } from '@repo/db';
import { CreateDocumentVersionDto, UpdateDocumentVersionDto } from '../dto/create-document-version.dto';
import { HelperService } from './helper.service';
import { AdminAuditLogEvent, AuditEvents } from 'src/audit-logs/audit-logs.events';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RequestAdmin } from 'src/auth/dto/request-admin.dto';

@Injectable()
export class DocumentVersionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createDocument(dto: CreateDocumentVersionDto, admin: RequestAdmin, file?: Express.Multer.File) {
    let documentUrl: string | undefined;
    let documentKey: string | undefined;

    if (file) {
      const uploadResult = await this.helperService.uploadDocumentToS3(file, dto.documentType);
      documentUrl = uploadResult.url;
      documentKey = uploadResult.key;
    }

    const effectiveDate = new Date(dto.effectiveDate);

    await this.prisma.$transaction(async (tx) => {
      const latestVersion = await tx.documentVersion.findFirst({
        where: {
          documentType: dto.documentType,
        },
        orderBy: {
          version: 'desc',
        },
      });

      const nextVersion = latestVersion ? latestVersion.version + 1 : 1;

      await tx.documentVersion.create({
        data: {
          documentType: dto.documentType,
          version: nextVersion,
          effectiveDate: effectiveDate,
          documentUrl,
          documentKey,
        },
      });
    });

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Created document version',
      category: AdminAuditLogCategory.DOCUMENT_MANAGEMENT,
      metadata: {
        documentType: dto.documentType,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);

    return { message: 'Document version created successfully' };
  }

  async updateDocument(
    documentId: string,
    dto: UpdateDocumentVersionDto,
    admin: RequestAdmin,
    file?: Express.Multer.File
  ) {
    const existingDocument = await this.helperService.getByIdOrThrow(documentId);

    let documentUrl: string | undefined;
    let documentKey: string | undefined;

    let oldDocumentKey: string | null = null;

    if (file) {
      const uploadResult = await this.helperService.uploadDocumentToS3(file, existingDocument.documentType);
      documentUrl = uploadResult.url;
      documentKey = uploadResult.key;

      oldDocumentKey = existingDocument.documentKey;
    }

    await this.prisma.documentVersion.update({
      where: { id: documentId },
      data: {
        ...(dto.effectiveDate && { effectiveDate: new Date(dto.effectiveDate) }),
        ...(documentUrl !== undefined && { documentUrl }),
        ...(documentKey !== undefined && { documentKey }),
      },
    });

    if (oldDocumentKey) {
      await this.helperService.deleteDocumentFromS3(oldDocumentKey);
    }

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Updated document version',
      category: AdminAuditLogCategory.DOCUMENT_MANAGEMENT,
      metadata: {
        documentId,
        documentType: existingDocument.documentType as any,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return { message: 'Document version updated successfully' };
  }

  async deleteDocument(documentId: string, admin: RequestAdmin) {
    const existingDocument = await this.helperService.getByIdOrThrow(documentId);

    if (existingDocument.documentKey) {
      await this.helperService.deleteDocumentFromS3(existingDocument.documentKey);
    }

    await this.prisma.documentVersion.delete({ where: { id: documentId } });

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: 'Deleted document version',
      category: AdminAuditLogCategory.DOCUMENT_MANAGEMENT,
      metadata: {
        documentId,
        documentType: existingDocument.documentType as any,
      },
    };

    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return { message: 'Document version deleted successfully' };
  }

  async findAllDocuments(documentType?: DocumentType) {
    const where: Prisma.DocumentVersionWhereInput = documentType ? { documentType } : {};

    const versions = await this.prisma.documentVersion.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
    });

    return versions;
  }
}
