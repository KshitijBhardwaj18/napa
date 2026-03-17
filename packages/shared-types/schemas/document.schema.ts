import { z } from 'zod';
import { DocumentTypeEnum } from '../enums/document.enum';
import { baseDateSchema } from './common.schema';

export const CreateDocumentVersionSchema = z.object({
  documentType: z.nativeEnum(DocumentTypeEnum, {
    message: 'Document type is required',
  }),
  effectiveDate: baseDateSchema,
});

export type CreateDocumentVersionSchemaType = z.infer<typeof CreateDocumentVersionSchema>;
