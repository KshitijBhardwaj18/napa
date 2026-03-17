'use client';

import React from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';

interface InviteSuccessProps {
  isOpen: boolean;
  onClose: () => void;
  onViewDelegates: () => void;
  onAddAnother: () => void;
}

const InviteSuccess = ({ isOpen, onClose, onViewDelegates, onAddAnother }: InviteSuccessProps) => {
  const handleViewDelegates = () => {
    onClose();
    onViewDelegates();
  };

  const handleAddAnother = () => {
    onClose();
    onAddAnother();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent showCloseButton={false} className='max-w-xl'>
        <DialogHeader className='sr-only'>
          <DialogTitle>Invitation Sent Successfully</DialogTitle>
        </DialogHeader>
        <div className='flex flex-col items-center gap-6 py-4'>
          {/* Success Icon */}
          <div className='flex size-16 items-center justify-center rounded-full border-2 border-green-200 bg-green-50'>
            <CheckCircle2 className='size-8 text-green-600' />
          </div>

          {/* Title */}
          <div className='text-center'>
            <h2 className='text-2xl font-semibold text-primary tracking-tight'>Invitation Sent Successfully</h2>
          </div>

          {/* Description */}
          <p className='text-center font-medium'>
            The person you invite will receive a secure email with an access code. They&apos;ll need this code to view
            your account information.
          </p>

          {/* Action Buttons */}
          <div className='flex w-full flex-col gap-3'>
            <Button onClick={handleViewDelegates} className='w-full' size='lg'>
              View Delegates
            </Button>
            <Button onClick={handleAddAnother} variant='outline' className='w-full' size='lg'>
              Add Another Delegate
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InviteSuccess;
