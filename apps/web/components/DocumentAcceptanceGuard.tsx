'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Checkbox } from '@repo/ui/components/checkbox';
import { DOCUMENTS } from '@repo/shared-types/constants';
import { useAcceptDocuments, useGetAcceptedDocumentsStatus } from '@/queries/users/documents';
import LoadingButton from './general/LoadingButton';

export function DocumentAcceptanceGuard() {
  const [agreed, setAgreed] = useState(false);
  const [open, setOpen] = useState(false);

  const { data: documentStatus, isSuccess } = useGetAcceptedDocumentsStatus();
  const { mutate: acceptDocuments, isPending } = useAcceptDocuments();

  const shouldShowDialog = useMemo(() => {
    if (!isSuccess) return false;
    if (documentStatus.hasAcceptedDocuments) return false;
    return true;
  }, [isSuccess, documentStatus]);

  useEffect(() => {
    if (shouldShowDialog) setOpen(true);
    else setOpen(false);
  }, [shouldShowDialog]);

  const handleAgree = () => {
    acceptDocuments(undefined, {
      onSuccess: () => {
        setOpen(false);
        setAgreed(false);
      },
    });
  };

  const isUpdate = documentStatus?.hasPriorAcceptance ?? false;

  return (
    <Dialog open={open}>
      <DialogContent showCloseButton={false} onInteractOutside={(e) => e.preventDefault()} className='max-w-lg gap-6'>
        <div className='space-y-4'>
          <DialogHeader className='flex flex-col items-center gap-4'>
            <div className='flex size-16 items-center justify-center rounded-full bg-secondary/10'>
              <ShieldCheck className='size-8 text-secondary' />
            </div>
            <DialogTitle className='font-semibold'>
              {isUpdate ? 'Updated Terms & Privacy Policy' : 'Terms & Conditions and Privacy Policy'}
            </DialogTitle>
            <DialogDescription className='text-sm text-center text-foreground'>
              {isUpdate
                ? "We've made changes to our Terms & Conditions and Privacy Policy. To continue using the platform, please review and accept the updated versions."
                : 'Please review and accept Terms & Conditions and Privacy Policy to continue using the platform.'}
            </DialogDescription>
          </DialogHeader>

          <div className='flex items-start gap-2'>
            <Checkbox id='doc-agree' checked={agreed} onCheckedChange={(checked) => setAgreed(checked === true)} />
            <label htmlFor='doc-agree' className='cursor-pointer text-sm text-foreground leading-tight'>
              I agree to the{' '}
              <Link
                href={DOCUMENTS.TERMS_AND_CONDITIONS}
                target='_blank'
                rel='noopener noreferrer'
                className='font-semibold text-foreground underline!'
              >
                Terms & Conditions
              </Link>{' '}
              and{' '}
              <Link
                href={DOCUMENTS.PRIVACY_POLICY}
                target='_blank'
                rel='noopener noreferrer'
                className='font-semibold text-foreground underline!'
              >
                Privacy Policy
              </Link>
            </label>
          </div>
        </div>

        <DialogFooter>
          <LoadingButton
            variant='secondary'
            size='lg'
            className='w-full'
            disabled={!agreed || isPending}
            onClick={handleAgree}
            isLoading={isPending}
          >
            I Agree
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
