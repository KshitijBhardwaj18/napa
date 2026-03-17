'use client';

import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { AlertTriangle } from 'lucide-react';
import LoadingButton from './LoadingButton';
import AlertMessage from './AlertMessage';
import { cn } from '@repo/ui/lib/utils';

interface DoubleCheckDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  entityName: string;
  expectedInput: string;
  isLoading?: boolean;
  isDelete?: boolean;
  error?: string | null;
  confirmText?: string;
  icon?: React.ReactNode;
  iconBackgroundClassName?: string;
  stepOneHeadingClassName?: string;
  stepTwoHeadingClassName?: string;
}

export function DoubleCheckDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  entityName,
  expectedInput,
  isLoading = false,
  isDelete = true,
  error,
  confirmText = 'Permanently Delete',
  icon = <AlertTriangle className='size-6 text-destructive' />,
  iconBackgroundClassName = 'bg-destructive/10',
  stepOneHeadingClassName,
  stepTwoHeadingClassName,
}: DoubleCheckDeleteModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setInputValue('');
    }
  }, [isOpen]);

  const handleNext = () => setStep(2);

  const handleConfirm = async () => {
    if (inputValue !== expectedInput) return;
    await onConfirm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='w-full max-w-xl overflow-hidden'>
        {step === 1 ? (
          <>
            <DialogHeader className='flex flex-col items-center justify-center gap-4'>
              <div className={cn('flex items-center justify-center p-4 rounded-full w-fit', iconBackgroundClassName)}>
                {icon}
              </div>
              <DialogTitle className={cn('text-center', stepOneHeadingClassName)}>
                {isDelete ? 'Delete' : 'Restore'} {entityName}?
              </DialogTitle>
              <DialogDescription className='text-center'>
                {isDelete
                  ? `Are you absolutely sure you want to delete this ${entityName.toLowerCase()}?`
                  : `Are you absolutely sure you want to restore this ${entityName.toLowerCase()}?`}
              </DialogDescription>
              {error && <AlertMessage message={error} variant='destructive' />}
            </DialogHeader>
            <DialogFooter className='max-sm:flex-col max-sm:gap-2 grid grid-cols-2'>
              <Button type='button' variant='outline' onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button type='button' variant='destructive' onClick={handleNext} disabled={isLoading}>
                Yes, I understand
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader className='flex flex-col items-center justify-center gap-4'>
              <div className={cn('flex items-center justify-center p-4 rounded-full w-fit', iconBackgroundClassName)}>
                {icon}
              </div>
              <DialogTitle className={cn('text-center', stepTwoHeadingClassName)}>
                Confirm {isDelete ? 'Delete' : 'Restore'} {entityName}
              </DialogTitle>
              <DialogDescription className='pt-2'>
                To confirm, please type <strong>{expectedInput}</strong> below:
              </DialogDescription>
              {error && <AlertMessage message={error} variant='destructive' />}
            </DialogHeader>
            <div className='my-4'>
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={expectedInput}
                className='w-full border-destructive/20 focus-visible:ring-destructive/40'
                disabled={isLoading}
              />
            </div>
            <DialogFooter className='max-sm:flex-col max-sm:gap-2 grid grid-cols-2'>
              <Button type='button' variant='outline' onClick={() => setStep(1)} disabled={isLoading}>
                Back
              </Button>
              <LoadingButton
                type='button'
                variant='destructive'
                disabled={isLoading || inputValue !== expectedInput}
                onClick={handleConfirm}
                isLoading={isLoading}
              >
                {confirmText}
              </LoadingButton>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
