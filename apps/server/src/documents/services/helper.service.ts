import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from 'src/prisma/prisma.service';
import { S3Service } from 'src/aws/services/s3.service';
import { DocumentType } from '@repo/db';

@Injectable()
export class HelperService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service
  ) {}

  async getByIdOrThrow(documentId: string) {
    const document = await this.prisma.documentVersion.findUnique({ where: { id: documentId } });
    if (!document) {
      throw new NotFoundException('Document not found');
    }
    return document;
  }

  async uploadDocumentToS3(file: Express.Multer.File, documentType: DocumentType) {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(`Invalid file type. Allowed: PDF, DOC, DOCX`);
    }
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new BadRequestException('Document is too large. Max size is 10MB.');
    }

    const extension = this.getExtensionFromMimeType(file.mimetype);
    const fileName = `${randomUUID()}${extension}`;
    const folder = documentType === DocumentType.PRIVACY_POLICY ? 'privacy-policy' : 'terms-and-conditions';
    return this.s3Service.uploadFile(file, folder, fileName);
  }

  async deleteDocumentFromS3(key: string) {
    try {
      await this.s3Service.deleteFile(key);
    } catch (error) {
      console.error('Failed to delete file from S3', error);
    }
  }

  private getExtensionFromMimeType(mimeType: string) {
    switch (mimeType) {
      case 'application/pdf':
        return '.pdf';
      case 'application/msword':
        return '.doc';
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        return '.docx';
      default:
        return '';
    }
  }
}
