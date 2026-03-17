'use client';

import React, { useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import {
  useAdminDelegate,
  useUpdateDelegateDetails,
  useUpdateDelegateSecurity,
  useUpdateDelegatePreferences,
  useRestoreDelegateAccount,
  useDeleteDelegateAccount,
} from '@/queries';
import { Button } from '@repo/ui/components/button';
import { Badge } from '@repo/ui/components/badge';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@repo/ui/components/accordion';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AdminUpdateUserDetailsSchema,
  AdminUpdateSecuritySchema,
  AdminUpdatePreferencesSchema,
} from '@repo/shared-types/schemas';
import type {
  AdminUpdateUserDetailsInput,
  AdminUpdateSecurityInput,
  AdminUpdatePreferencesInput,
} from '@repo/shared-types/types';

import { DataLoader } from '../general/DataLoader';
import { EnumBadge } from '../general/CustomBadge';
import DelegatePersonalDetails from './DelegatePersonalDetails';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { DoubleCheckDeleteModal } from '../general/DoubleCheckDeleteModal';

type EditingCard = 'userDetails' | 'security' | 'preferences' | null;

interface DelegateDetailsProps {
  delegateId: string;
  userId: string;
}

export default function DelegateDetailsComponent({ delegateId, userId }: DelegateDetailsProps) {
  const router = useRouter();
  const { data: delegate, isLoading, isError } = useAdminDelegate(delegateId);

  const { mutate: updateDetails, isPending: isUpdatingDetails } = useUpdateDelegateDetails();
  const { mutate: updateSecurity, isPending: isUpdatingSecurity } = useUpdateDelegateSecurity();
  const { mutate: updatePreferences, isPending: isUpdatingPreferences } = useUpdateDelegatePreferences();

  const [editingCard, setEditingCard] = useState<EditingCard>(null);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const { mutate: restoreAccount, isPending: isRestoringAccount } = useRestoreDelegateAccount();
  const { mutate: deleteAccount, isPending: isDeletingAccount } = useDeleteDelegateAccount();

  const isPending = isUpdatingDetails || isUpdatingSecurity || isUpdatingPreferences;
  const isPendingDeletion = delegate?.user?.userDeletionRequest?.status === 'PENDING';

  const detailsForm = useForm<AdminUpdateUserDetailsInput>({
    resolver: zodResolver(AdminUpdateUserDetailsSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
    },
  });

  const securityForm = useForm<AdminUpdateSecurityInput>({
    resolver: zodResolver(AdminUpdateSecuritySchema),
    defaultValues: {
      twoFactorMethod: AuthenticationMethodEnum.EMAIL,
    },
  });

  const preferencesForm = useForm<AdminUpdatePreferencesInput>({
    resolver: zodResolver(AdminUpdatePreferencesSchema),
    defaultValues: {
      emailNotifications: false,
      textNotifications: false,
      financialAlertNotifications: false,
      monthlyReportNotifications: false,
      permissionChangeNotifications: true,
    },
  });

  if (isLoading) return <DataLoader />;
  if (isError || !delegate) return notFound();

  const delegateUser = delegate.user;
  const inviter = delegate.inviter;
  const name =
    [delegateUser?.firstName, delegateUser?.lastName].filter(Boolean).join(' ') || delegateUser?.email || '—';
  const inviterName = [inviter?.firstName, inviter?.lastName].filter(Boolean).join(' ') || inviter?.email || '—';

  const startEdit = (card: EditingCard) => {
    setEditingCard(card);
    switch (card) {
      case 'userDetails':
        detailsForm.reset({
          firstName: delegateUser?.firstName || '',
          lastName: delegateUser?.lastName || '',
          email: delegateUser?.email || '',
          phoneNumber: delegateUser?.phoneNumber || '',
        });
        break;
      case 'security':
        securityForm.reset({
          twoFactorMethod: delegateUser?.userAuth?.twoFactorMethod as AuthenticationMethodEnum,
        });
        break;
      case 'preferences':
        preferencesForm.reset({
          emailNotifications: !!delegateUser?.notificationPreferences?.emailNotifications,
          textNotifications: !!delegateUser?.notificationPreferences?.textNotifications,
          financialAlertNotifications: !!delegateUser?.notificationPreferences?.financialAlertNotifications,
          monthlyReportNotifications: !!delegateUser?.notificationPreferences?.monthlyReportNotifications,
          permissionChangeNotifications: !!delegateUser?.notificationPreferences?.permissionChangeNotifications,
        });
        break;
    }
  };

  const cancelEdit = () => setEditingCard(null);

  const saveEdit = () => {
    const onSuccess = () => setEditingCard(null);
    switch (editingCard) {
      case 'userDetails':
        return detailsForm.handleSubmit((data) => updateDetails({ delegateId, data }, { onSuccess }))();
      case 'security':
        return securityForm.handleSubmit((data) => updateSecurity({ delegateId, data }, { onSuccess }))();
      case 'preferences':
        return preferencesForm.handleSubmit((data) => updatePreferences({ delegateId, data }, { onSuccess }))();
    }
  };

  const handleActionConfirm = () => {
    const onSuccess = () => {
      setIsActionDialogOpen(false);
    };

    if (isPendingDeletion) {
      restoreAccount(delegateId, { onSuccess });
    } else {
      deleteAccount(delegateId, { onSuccess });
    }
  };

  return (
    <div className='space-y-6'>
      <div>
        <Button variant='ghost' onClick={() => router.push(`/users/${userId}`)} className='mb-2'>
          <ArrowLeft className='h-4 w-4' />
          Back to {inviterName}
        </Button>
        <div>
          <div className='flex items-center gap-3'>
            <h2 className='text-3xl font-bold tracking-tight'>{name}</h2>
            <Badge variant='outline'>DELEGATE</Badge>
            <EnumBadge value={isPendingDeletion ? 'PENDING_DELETION' : 'ACTIVE'} />
          </div>
          <p className='text-muted-foreground'>
            {delegateUser?.email} &middot; {delegateUser?.phoneNumber || 'No phone'}
          </p>
        </div>
      </div>

      <DelegatePersonalDetails
        delegate={delegate}
        editingCard={editingCard}
        onStartEdit={startEdit}
        onCancelEdit={cancelEdit}
        onSaveEdit={saveEdit}
        isPending={isPending}
        detailsForm={detailsForm}
        securityForm={securityForm}
        preferencesForm={preferencesForm}
      />

      <Accordion type='single' collapsible className='w-full'>
        <AccordionItem value='danger-zone' className='border-destructive/50 border rounded-xl px-4 bg-card shadow-sm'>
          <AccordionTrigger className='text-destructive hover:no-underline py-6'>
            <span className='text-lg font-semibold leading-none tracking-tight'>Danger Zone</span>
          </AccordionTrigger>
          <AccordionContent className='pb-6'>
            <div className='flex flex-row items-center justify-between gap-4'>
              <div className='flex flex-col'>
                <span className='font-medium'>
                  {isPendingDeletion ? 'Restore Delegate Account' : 'Delete Delegate'}
                </span>
                <span className='text-sm text-muted-foreground'>
                  {isPendingDeletion
                    ? 'This delegate account is currently scheduled for deletion. Restoring it will cancel the deletion process.'
                    : 'Once you delete a delegate, they will immediately lose access to their account. The account will be deleted from the system after 15 days. You can restore the account within this period.'}
                </span>
              </div>
              <Button
                variant={isPendingDeletion ? 'default' : 'destructive'}
                onClick={() => setIsActionDialogOpen(true)}
              >
                {isPendingDeletion ? 'Restore Account' : 'Delete Delegate'}
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <DoubleCheckDeleteModal
        isOpen={isActionDialogOpen}
        onClose={() => setIsActionDialogOpen(false)}
        onConfirm={handleActionConfirm}
        isLoading={isPendingDeletion ? isRestoringAccount : isDeletingAccount}
        entityName='Delegate'
        expectedInput={isPendingDeletion ? 'RESTORE' : delegateUser?.email || ''}
        confirmText={isPendingDeletion ? 'Restore Account' : 'Delete'}
        isDelete={!isPendingDeletion}
      />

      <div className='text-sm text-muted-foreground'>
        Delegate since: {format(new Date(delegate.createdAt), 'MMMM d, yyyy')}
      </div>
    </div>
  );
}
