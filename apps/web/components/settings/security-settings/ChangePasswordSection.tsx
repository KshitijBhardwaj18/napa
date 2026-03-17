'use client';

import React, { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff, Check } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@repo/ui/components/accordion';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Progress } from '@repo/ui/components/progress';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChangePasswordSchema } from '@repo/shared-types/schemas';
import { ChangePasswordInput } from '@repo/shared-types/types';
import { calculatePasswordStrength } from '@/helpers/validation.helpers';
import { useChangePassword } from '@/queries/settings';
import { CustomAlertDialog } from '../../general/CustomAlertDialog';
import { cn } from '@repo/ui/lib/utils';
import LoadingButton from '../../general/LoadingButton';
import ResetPassword from './ResetPassword';
import { signOut } from 'next-auth/react';

const ChangePasswordSection = () => {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [showConfirmPasswordChangeModal, setShowConfirmPasswordChangeModal] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [formData, setFormData] = useState<ChangePasswordInput | null>(null);

  const {
    mutate: changePassword,
    isPending,
    error: changePasswordError,
    reset: resetChangePasswordError,
  } = useChangePassword();

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const newPassword = form.watch('newPassword');
  const confirmPassword = form.watch('confirmPassword');
  const passwordStrength = calculatePasswordStrength(newPassword);

  const passwordStrengthColors = {
    Weak: 'bg-destructive text-destructive-foreground',
    Medium: 'bg-yellow-500 text-yellow-foreground',
    Strong: 'bg-green-500 text-green-foreground',
  };

  const handleFormSubmit = (data: ChangePasswordInput) => {
    setFormData(data);
    setShowConfirmPasswordChangeModal(true);
  };

  const handleConfirmUpdate = () => {
    if (!formData) return;

    changePassword(formData, {
      onSuccess: () => {
        form.reset();
        setShowConfirmPasswordChangeModal(false);
        setFormData(null);
        setTimeout(async () => {
          await signOut({
            callbackUrl: '/login',
          });
        }, 1500);
      },
    });
  };

  const isNewPasswordValid = newPassword && !form.formState.errors.newPassword;
  const isConfirmPasswordValid = confirmPassword && newPassword === confirmPassword;

  // Password Reset Handlers
  const handleForgotPasswordClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowResetConfirmModal(true);
  };

  useEffect(() => {
    if (showConfirmPasswordChangeModal) {
      resetChangePasswordError();
    }
  }, [showConfirmPasswordChangeModal]);

  return (
    <>
      <Accordion type='single' collapsible className='w-full bg-card' defaultValue='change-password'>
        <AccordionItem value='change-password' className='border rounded-lg'>
          <AccordionTrigger className='px-4 hover:no-underline'>
            <div className='flex items-center gap-2 text-primary font-semibold'>
              <Lock className='size-5' />
              <span>Change Password</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className='px-4' id='change-password'>
            <div className='bg-muted-foreground/10 p-3 rounded-lg mb-4'>
              <p className='text-sm text-foreground font-bold'>
                Note: Enter your current password, then set new password and confirm it.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleFormSubmit)} className='space-y-4 w-1/2'>
                {/* Current Password */}
                <FormField
                  control={form.control}
                  name='currentPassword'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Password</FormLabel>
                      <FormControl>
                        <div className='relative'>
                          <Input
                            type={showCurrentPassword ? 'text' : 'password'}
                            placeholder='Enter Your Current Password'
                            {...field}
                            className='pr-10'
                          />
                          <button
                            type='button'
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'
                            aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                          >
                            {showCurrentPassword ? <Eye className='h-4 w-4' /> : <EyeOff className='h-4 w-4' />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                      <div className='text-right'>
                        <button
                          type='button'
                          onClick={handleForgotPasswordClick}
                          className='text-sm text-primary font-medium hover:text-primary/80 transition-colors'
                        >
                          Forgot Password?
                        </button>
                      </div>
                    </FormItem>
                  )}
                />

                {/* New Password */}
                <FormField
                  control={form.control}
                  name='newPassword'
                  render={({ field }) => (
                    <FormItem>
                      <div className='flex items-center justify-between'>
                        <FormLabel>New Password</FormLabel>
                        {isNewPasswordValid && <Check className='h-4 w-4 text-green-500' />}
                      </div>
                      <FormControl>
                        <div className='relative'>
                          <Input
                            type={showNewPassword ? 'text' : 'password'}
                            placeholder='Enter New Password'
                            {...field}
                            className={cn('pr-10', isNewPasswordValid && 'border-green-500')}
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
                      {newPassword && (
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
                        <FormLabel>Confirm New Password</FormLabel>
                        {isConfirmPasswordValid && <Check className='h-4 w-4 text-green-500' />}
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

                <LoadingButton
                  type='submit'
                  className='w-full'
                  disabled={!form.formState.isValid || isPending}
                  isLoading={isPending}
                >
                  Update Password
                </LoadingButton>
              </form>
            </Form>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Confirmation Dialog */}
      {showConfirmPasswordChangeModal && (
        <CustomAlertDialog
          isOpen={showConfirmPasswordChangeModal}
          onClose={() => setShowConfirmPasswordChangeModal(false)}
          onConfirm={handleConfirmUpdate}
          isLoading={isPending}
          title='Password Update Confirmation'
          description='Are you sure you want to update your password?'
          confirmText='Update Password'
          cancelText='Cancel Updating'
          icon={<Lock className='size-8 text-secondary' />}
          iconBackgroundClassName='bg-secondary/10'
          confirmButtonClassName='bg-secondary hover:bg-secondary/80'
          error={changePasswordError?.message}
        />
      )}

      {/* Password Reset Modals */}
      <ResetPassword
        setShowResetConfirmModal={setShowResetConfirmModal}
        showResetConfirmModal={showResetConfirmModal}
      />
    </>
  );
};

export default ChangePasswordSection;
