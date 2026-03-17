import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from 'src/prisma/prisma.service';
import { S3Service } from 'src/aws/services/s3.service';

@Injectable()
export class HelperService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service
  ) {}

  async getByIdOrThrow(resourceId: string) {
    const resource = await this.prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  async uploadResourceImageToS3(file: Express.Multer.File) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`);
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new BadRequestException('Image is too large. Max size is 5MB.');
    }

    const extension = this.getExtensionFromMimeType(file.mimetype);
    const fileName = `${randomUUID()}${extension}`;
    return this.s3Service.uploadFile(file, 'resources', fileName);
  }

  async deleteResourceImageFromS3(key: string) {
    try {
      await this.s3Service.deleteFile(key);
    } catch (error) {
      console.error('Failed to delete file from S3', error);
    }
  }

  private getExtensionFromMimeType(mimeType: string) {
    switch (mimeType) {
      case 'image/jpeg':
        return '.jpg';
      case 'image/png':
        return '.png';
      case 'image/webp':
        return '.webp';
      default:
        return '';
    }
  }
}
