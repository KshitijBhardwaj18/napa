'use client';
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import { Sparkles } from 'lucide-react';
import { useConfirmAI } from '@/queries';
import LoadingButton from '../general/LoadingButton';
import { useRedirect } from '@/hooks/useRedirect';

interface AIConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AIConfirmationDialog = ({ isOpen, onOpenChange }: AIConfirmationDialogProps) => {
  const { redirectToDashboard } = useRedirect();
  const [hasAccepted, setHasAccepted] = useState(false);
  const { mutate: confirmAI, isPending: isConfirming } = useConfirmAI();

  const handleConfirm = () => {
    confirmAI(undefined, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  const handleCancel = () => {
    onOpenChange(false);
    redirectToDashboard();
    window.location.reload();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-xl overflow-hidden' onInteractOutside={(e) => e.preventDefault()}>
        <div className='flex flex-col items-center space-y-4'>
          <div className='size-16 p-4 rounded-full bg-secondary/10 flex items-center justify-center'>
            <Sparkles className='text-secondary' />
          </div>

          <DialogHeader className='space-y-2 w-full'>
            <DialogTitle className='text-center'>AI Assistant Notice</DialogTitle>
            <DialogDescription className='text-justify text-foreground'>
              This assistant helps explain your accounts, alerts, and reports using AI. It does not move money or make
              changes to your accounts.
              <br />
              <br /> Messages you share with this chatbot are processed only within the Sentinel application. We do not
              transmit your data to any external AI models or public chatbots.
            </DialogDescription>
          </DialogHeader>

          <div className='w-full'>
            <div className='flex items-center space-x-3 p-2'>
              <Checkbox
                id='terms'
                checked={hasAccepted}
                onCheckedChange={(checked) => setHasAccepted(checked as boolean)}
              />
              <label htmlFor='terms' className='text-foreground font-medium cursor-pointer'>
                I understand I'm using an AI assistant and agree to continue.
              </label>
            </div>
          </div>

          <div className='flex flex-col w-full gap-3'>
            <LoadingButton
              className='w-full'
              size='lg'
              variant='secondary'
              onClick={handleConfirm}
              disabled={!hasAccepted || isConfirming}
              isLoading={isConfirming}
            >
              Continue
            </LoadingButton>
            <Button variant='outline' size='lg' onClick={handleCancel} disabled={isConfirming}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
