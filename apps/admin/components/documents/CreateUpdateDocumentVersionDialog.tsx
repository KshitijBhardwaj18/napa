'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import { Button } from '@repo/ui/components/button';
import { DatePicker } from '@/components/common/DatePicker';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '@/components/general/AlertMessage';
import { useCreateDocumentVersion, useUpdateDocumentVersion } from '@/queries';
import { DocumentTypeEnum } from '@repo/shared-types/enums';
import { CreateDocumentVersionInput, DocumentVersionType } from '@repo/shared-types/types';
import { CreateDocumentVersionSchema } from '@repo/shared-types/schemas';
import { Input } from '@repo/ui/components/input';
import { toast } from 'sonner';
import RequiredStar from '../general/RequiredStar';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { Link } from 'lucide-react';

const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

interface CreateUpdateDocumentVersionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentVersion?: DocumentVersionType | null;
}

const getDefaultValues = (documentVersion?: DocumentVersionType | null): CreateDocumentVersionInput => ({
  documentType: (documentVersion?.documentType as DocumentTypeEnum) ?? undefined,
  effectiveDate: documentVersion?.effectiveDate ? new Date(documentVersion.effectiveDate).toISOString() : '',
});

export function CreateUpdateDocumentVersionDialog({
  open,
  onOpenChange,
  documentVersion,
}: CreateUpdateDocumentVersionDialogProps) {
  const form = useForm<CreateDocumentVersionInput>({
    resolver: zodResolver(CreateDocumentVersionSchema),
    defaultValues: getDefaultValues(documentVersion),
  });

  const {
    mutate: createDocumentVersion,
    isPending: isCreating,
    error: createError,
    reset: resetCreateError,
  } = useCreateDocumentVersion();

  const {
    mutate: updateDocumentVersion,
    isPending: isUpdating,
    error: updateError,
    reset: resetUpdateError,
  } = useUpdateDocumentVersion();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileErrorMessage, setFileErrorMessage] = useState<string | null>(null);

  const isLoading = isCreating || isUpdating;

  const handleFileChange = useCallback((file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setFileErrorMessage(null);
      return;
    }

    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      setFileErrorMessage(`Invalid file type. Allowed: PDF, DOC, DOCX`);
      return;
    }

    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      setFileErrorMessage('Document is too large. Max size is 10MB.');
      return;
    }

    setSelectedFile(file);
    setFileErrorMessage(null);
  }, []);

  const handleSubmit = async (data: CreateDocumentVersionInput) => {
    const formData = new FormData();
    formData.append('documentType', data.documentType);
    formData.append('effectiveDate', new Date(data.effectiveDate).toISOString());

    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    if (documentVersion) {
      updateDocumentVersion(
        { documentId: documentVersion.id, data: formData },
        {
          onSuccess: () => {
            setSelectedFile(null);
            onOpenChange(false);
          },
        },
      );
    } else {
      createDocumentVersion(formData, {
        onSuccess: () => {
          setSelectedFile(null);
          onOpenChange(false);
        },
      });
    }
  };

  useEffect(() => {
    if (open) {
      form.reset(getDefaultValues(documentVersion));
      setSelectedFile(null);
      setFileErrorMessage(null);
    }
  }, [open, documentVersion, form]);

  const error = createError?.message || updateError?.message || fileErrorMessage;
  useResetErrorOnChange(form, documentVersion ? resetUpdateError : resetCreateError);

  const title = documentVersion ? 'Update Document Version' : 'Create New Document Version';
  const description = documentVersion
    ? 'Update an existing document version'
    : 'Create a new version for a document type with an effective date.';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-xl'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='documentType'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Document Type <RequiredStar />
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={!!documentVersion}>
                    <FormControl>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder='Select document type' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={DocumentTypeEnum.PRIVACY_POLICY}>Privacy Policy</SelectItem>
                      <SelectItem value={DocumentTypeEnum.TERMS_AND_CONDITIONS}>Terms and Conditions</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='effectiveDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Effective Date <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <DatePicker value={field.value} onChange={field.onChange} placeholder='Select effective date' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>Document</FormLabel>
              <FormControl>
                <Input
                  type='file'
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  disabled={isLoading}
                  accept={ALLOWED_DOCUMENT_TYPES.join(',')}
                />
              </FormControl>
              <div className='text-muted-foreground text-xs'>
                PDF, DOC, DOCX. Max {Math.floor(MAX_DOCUMENT_SIZE_BYTES / (1024 * 1024))}MB.
              </div>
            </FormItem>

            {documentVersion?.documentUrl && !selectedFile && (
              <div className='flex items-center gap-2 text-blue-500 hover:underline'>
                <Link className='size-3.5' />
                <a href={documentVersion.documentUrl} target='_blank' rel='noopener noreferrer' className='text-sm'>
                  View Current Document
                </a>
              </div>
            )}

            {error && <AlertMessage message={error} variant='destructive' />}

            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => onOpenChange(false)} disabled={isLoading}>
                Cancel
              </Button>
              <LoadingButton variant='default' type='submit' isLoading={isLoading}>
                {documentVersion ? 'Update' : 'Create Version'}
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
