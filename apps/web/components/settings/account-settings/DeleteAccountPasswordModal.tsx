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
import { Input } from '@repo/ui/components/input';
import { Eye, EyeOff } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '@/components/general/AlertMessage';
import { UseFormReturn } from 'react-hook-form';
import { ValidatePasswordInput } from '@repo/shared-types/types';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';

interface DeleteAccountPasswordModalProps {
  form: UseFormReturn<ValidatePasswordInput>;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ValidatePasswordInput) => void;
  isLoading?: boolean;
  error?: string | null;
}

export function DeleteAccountPasswordModal({
  form,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  error,
}: DeleteAccountPasswordModalProps) {
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      form.reset();
    }
  }, [form, isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className='w-full max-w-xl overflow-hidden bg-background'
      >
        <DialogHeader className='flex flex-col gap-2'>
          <DialogTitle className='text-xl'>Enter Your Password</DialogTitle>
          <DialogDescription className='text-sm text-foreground'>
            To delete your account permanently, you need to enter your password.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='password'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className='relative'>
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder='Enter your password'
                        className='pr-10'
                        {...field}
                      />
                      <button
                        type='button'
                        onClick={() => setShowPassword(!showPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        disabled={isLoading}
                      >
                        {!showPassword ? <EyeOff className='size-4' /> : <Eye className='size-4' />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <AlertMessage message={error} variant='destructive' />}
            <DialogFooter className='gap-2 sm:justify-start w-full mt-2'>
              <LoadingButton
                type='submit'
                isLoading={isLoading}
                disabled={!form.formState.isValid || isLoading}
                className='w-full'
              >
                Continue
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
