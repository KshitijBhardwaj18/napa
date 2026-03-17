import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DocumentVersionsService } from './services/document-versions.service';
import { CreateDocumentVersionDto, UpdateDocumentVersionDto } from './dto/create-document-version.dto';
import { AdminGuard } from '../auth/guards/admin.guard';
import { DocumentType } from '@repo/db';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator';
import { RequestAdmin } from '../auth/dto/request-admin.dto';

@Controller('documents')
@ApiTags('Document Versions - Admin Only')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private readonly documentVersionsService: DocumentVersionsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Create a new document version' })
  async create(
    @Body() dto: CreateDocumentVersionDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    return this.documentVersionsService.createDocument(dto, admin, file);
  }

  @Get()
  @ApiOperation({ summary: 'Get all document versions' })
  async findAll(@Query('documentType') documentType?: DocumentType) {
    return this.documentVersionsService.findAllDocuments(documentType);
  }

  @Patch(':documentId')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Update a document version' })
  async update(
    @Param('documentId') documentId: string,
    @Body() dto: UpdateDocumentVersionDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    return this.documentVersionsService.updateDocument(documentId, dto, admin, file);
  }

  @Delete(':documentId')
  @ApiOperation({ summary: 'Delete a document version' })
  async delete(@Param('documentId') documentId: string, @CurrentAdmin() admin: RequestAdmin) {
    return this.documentVersionsService.deleteDocument(documentId, admin);
  }
}
