'use client';

import { useCallback, useEffect } from 'react';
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
import { Input } from '@repo/ui/components/input';
import { Button } from '@repo/ui/components/button';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '@/components/general/AlertMessage';
import { useCreateAdmin, useUpdateAdmin } from '@/queries';
import { AdminUserType, CreateAdminInput } from '@repo/shared-types/types';
import { CreateAdminSchema } from '@repo/shared-types/schemas';
import RequiredStar from '../general/RequiredStar';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

interface CreateUpdateAdminDialogProps {
  isOpen: boolean;
  onClose: () => void;
  admin?: AdminUserType | null;
}

const getDefaultValues = (admin?: AdminUserType | null): CreateAdminInput => ({
  email: admin?.email ?? '',
  firstName: admin?.firstName ?? '',
  lastName: admin?.lastName ?? '',
});

export default function CreateUpdateAdminDialog({ isOpen, onClose, admin }: CreateUpdateAdminDialogProps) {
  const { mutate: createAdmin, isPending: isCreating, error: createError, reset: resetCreateError } = useCreateAdmin();
  const { mutate: updateAdmin, isPending: isUpdating, error: updateError, reset: resetUpdateError } = useUpdateAdmin();

  const form = useForm<CreateAdminInput>({
    resolver: zodResolver(CreateAdminSchema),
    defaultValues: getDefaultValues(admin),
  });

  const isLoading = isCreating || isUpdating;
  const isEditMode = !!admin;

  const handleSubmit = useCallback(
    (data: CreateAdminInput) => {
      const payload = {
        email: data.email.trim(),
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
      };

      if (isEditMode) {
        updateAdmin(
          { id: admin.id, data: payload },
          {
            onSuccess: () => {
              onClose();
            },
          },
        );
      } else {
        createAdmin(payload, {
          onSuccess: () => {
            onClose();
          },
        });
      }
    },
    [isEditMode, admin, updateAdmin, createAdmin, onClose],
  );

  useEffect(() => {
    if (isOpen) {
      form.reset(getDefaultValues(admin));
    }
  }, [isOpen, admin, form]);

  const title = isEditMode ? 'Update Admin' : 'Create Admin';
  const description = isEditMode
    ? 'Update the details of this admin user.'
    : 'Enter the details of the admin user you want to create.';

  const error = createError?.message || updateError?.message;
  const resetError = isEditMode ? resetUpdateError : resetCreateError;
  useResetErrorOnChange(form, resetError);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='w-full max-w-xl'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='firstName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    First Name <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input className='text-foreground' {...field} placeholder='John' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='lastName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Last Name <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input className='text-foreground' {...field} placeholder='Doe' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Email <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input className='text-foreground' {...field} placeholder='admin@example.com' type='email' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <AlertMessage message={error} variant='destructive' />}
            <DialogFooter className='max-sm:flex-col max-sm:gap-2 grid grid-cols-2'>
              <Button type='button' variant='outline' disabled={isLoading} onClick={onClose}>
                Cancel
              </Button>
              <LoadingButton type='submit' isLoading={isLoading} disabled={isLoading}>
                {isEditMode ? 'Update' : 'Create'}
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
