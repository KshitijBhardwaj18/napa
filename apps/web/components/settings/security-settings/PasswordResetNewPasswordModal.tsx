'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Check, Eye, EyeOff, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '../../general/LoadingButton';
import CustomTooltip from '@/components/CustomTooltip';
import AlertMessage from '@/components/general/AlertMessage';
import { RegisterPasswordInput } from '@repo/shared-types/types';
import { RegisterPasswordSchema } from '@repo/shared-types/schemas';
import { calculatePasswordStrength } from '@/helpers/validation.helpers';
import { cn } from '@repo/ui/lib/utils';
import { Progress } from '@repo/ui/components/progress';

interface PasswordResetNewPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RegisterPasswordInput) => void;
  isLoading?: boolean;
  error?: string;
}

export const PasswordResetNewPasswordModal: React.FC<PasswordResetNewPasswordModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  error,
}) => {
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterPasswordInput>({
    resolver: zodResolver(RegisterPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const passwordTooltipContent =
    'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character';

  const passwordStrengthColors = {
    Weak: 'bg-destructive text-destructive-foreground',
    Medium: 'bg-yellow-500 text-yellow-foreground',
    Strong: 'bg-green-500 text-green-foreground',
  };

  const password = form.watch('password');
  const confirmPassword = form.watch('confirmPassword');
  const passwordStrength = calculatePasswordStrength(password);
  const isPasswordValid = password && !form.formState.errors.password;
  const isConfirmPasswordValid = confirmPassword && password === confirmPassword;

  const handleSubmit = (data: RegisterPasswordInput) => {
    onSubmit(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-xl space-y-2' onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className='text-center'>
          <DialogTitle>Create New Password</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-6'>
            <FormField
              control={form.control}
              name='password'
              render={({ field }) => (
                <FormItem>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <FormLabel>New Password</FormLabel>
                      {isPasswordValid && <Check className='h-4 w-4 text-green-500' />}
                    </div>
                    <CustomTooltip content={passwordTooltipContent} isOpen={!isPasswordValid && !!field.value}>
                      <Info className='h-4 w-4 text-muted-foreground hover:text-foreground transition-colors cursor-pointer' />
                    </CustomTooltip>
                  </div>
                  <FormControl>
                    <div className='relative'>
                      <Input
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder='Enter New Password'
                        {...field}
                        className={cn('pr-10', isPasswordValid && 'border-green-500')}
                      />
                      <button
                        type='button'
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      >
                        {showNewPassword ? <Eye className='h-4 w-4' /> : <EyeOff className='h-4 w-4' />}
                      </button>
                    </div>
                  </FormControl>
                  {password && (
                    <>
                      <Progress
                        value={passwordStrength.score}
                        className='h-2'
                        indicatorClassName={passwordStrengthColors[passwordStrength.label]}
                      />
                      <p className='text-sm text-muted-foreground'>Password Strength: {passwordStrength.label}</p>
                    </>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Confirm New Password */}
            <FormField
              control={form.control}
              name='confirmPassword'
              render={({ field }) => (
                <FormItem>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <FormLabel>Confirm New Password</FormLabel>
                      {isConfirmPasswordValid && <Check className='h-4 w-4 text-green-500' />}
                    </div>
                  </div>
                  <FormControl>
                    <div className='relative'>
                      <Input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder='Confirm Your New Password'
                        {...field}
                        className={cn('pr-10', isConfirmPasswordValid && 'border-green-500')}
                      />
                      <button
                        type='button'
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? <Eye className='h-4 w-4' /> : <EyeOff className='h-4 w-4' />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && <AlertMessage message={error} variant='destructive' />}

            <LoadingButton
              type='submit'
              className='w-full'
              disabled={!form.formState.isValid || isLoading}
              isLoading={isLoading}
            >
              Create New Password
            </LoadingButton>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
