import { CreateDocumentVersionSchema } from '../schemas/document.schema';
import { z } from 'zod';
import { DocumentVersion } from '@repo/db';

export type DocumentVersionType = DocumentVersion;

export type CreateDocumentVersionInput = z.infer<typeof CreateDocumentVersionSchema>;
