import { IsEnum, IsNotEmpty, IsDateString } from 'class-validator';
import { PartialType } from '@nestjs/swagger';
import { DocumentType } from '@repo/db';
import { CreateDocumentVersionInput } from '@repo/shared-types/types';

export class CreateDocumentVersionDto implements CreateDocumentVersionInput {
  @IsEnum(DocumentType)
  @IsNotEmpty({ message: 'Document type is required' })
  documentType: any;

  @IsDateString()
  @IsNotEmpty({ message: 'Effective date is required' })
  effectiveDate: string;
}

export class UpdateDocumentVersionDto extends PartialType(CreateDocumentVersionDto) {}
