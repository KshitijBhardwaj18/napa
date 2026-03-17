'use client';

import React from 'react';
import { useState } from 'react';
import { Shield, ChevronRight, FileText, Lock, ExternalLink, XIcon } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Separator } from '@repo/ui/components/separator';
import { Button } from '@repo/ui/components/button';
import Link from 'next/link';
import { DOCUMENTS } from '@repo/shared-types/constants';

export const LegalAndPrivacyInformation: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)} className='w-full text-left h-14'>
        <div className='flex items-center justify-between rounded-lg border bg-card p-4'>
          <div className='flex items-center gap-2 text-primary'>
            <Shield className='size-5' />
            <span className='text-base font-semibold'>Legal and Privacy Information</span>
          </div>
          <ChevronRight className='size-4 text-muted-foreground' />
        </div>
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='max-w-xl p-0 pb-2 overflow-hidden' showCloseButton={false}>
          <DialogClose className='absolute right-4 top-4 text-background'>
            <XIcon className='size-5' />
          </DialogClose>
          <DialogHeader className='bg-secondary px-4 py-3'>
            <DialogTitle className='flex items-center gap-2 text-background text-lg font-semibold'>
              <Shield className='size-5' />
              Legal and Privacy Information
            </DialogTitle>
          </DialogHeader>

          <div className='space-y-4 bg-background px-4 py-3'>
            <div className='rounded-2xl border p-4 space-y-4 bg-secondary/5'>
              <div className='space-y-1'>
                <p className='text-lg font-semibold'>Important Documents</p>
                <p className='text-sm text-foreground'>
                  Please review our legal documents to understand how we protect your information and the terms
                  governing your use of Napa.
                </p>
              </div>

              <div className='space-y-2'>
                <Card className='border shadow-none rounded-2xl p-4'>
                  <CardHeader className='flex flex-row items-start gap-2 p-0'>
                    <FileText className='size-5 mt-1 shrink-0 text-secondary' />
                    <div className='space-y-2'>
                      <div className='space-y-1'>
                        <CardTitle className='text-base font-semibold text-foreground'>
                          Terms &amp; Conditions
                        </CardTitle>
                        <p className='text-sm text-foreground'>
                          Our terms of service outline the rules and regulations for using Napa, including user
                          responsibilities, service limitations, and account management.
                        </p>
                      </div>
                      <div className='flex items-center gap-1'>
                        <Link
                          href={DOCUMENTS.TERMS_AND_CONDITIONS}
                          target='_blank'
                          className='inline-flex items-center gap-1 text-sm font-medium text-secondary hover:underline'
                        >
                          <ExternalLink className='size-3' />
                          Read Terms &amp; Conditions
                        </Link>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                <Card className='border shadow-none rounded-2xl p-4'>
                  <CardHeader className='flex flex-row items-start gap-2 p-0'>
                    <Lock className='size-5 mt-1 shrink-0 text-secondary' />
                    <div className='space-y-2'>
                      <div className='space-y-1'>
                        <CardTitle className='text-base font-semibold text-foreground'>Privacy Policy</CardTitle>
                        <p className='text-sm text-foreground'>
                          Learn how we collect, use, protect, and share your personal and financial information. We are
                          committed to maintaining the highest standards of data security and privacy.
                        </p>
                      </div>
                      <div className='flex items-center gap-1'>
                        <Link
                          href={DOCUMENTS.PRIVACY_POLICY}
                          target='_blank'
                          className='inline-flex items-center gap-1 text-sm font-medium text-secondary hover:underline'
                        >
                          <ExternalLink className='size-3' />
                          Read Privacy Policy
                        </Link>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </div>
            </div>

            <div className='space-y-4'>
              <p className='text-sm text-foreground text-center'>Last updated : February 2026</p>
              <Button type='button' size='default' className='w-full' onClick={() => setIsOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default LegalAndPrivacyInformation;
