'use client';

import React, { useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import {
  useAdminUser,
  useAdminUserAuditLogsList,
  useUpdateUserDetails,
  useUpdateUserSecurity,
  useUpdateUserPreferences,
  useRestorePrimaryUserAccount,
  useDeletePrimaryUserAccount,
} from '@/queries';
import { Button } from '@repo/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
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

import { CustomTable } from '../common/CustomTable';
import { DataLoader } from '../general/DataLoader';
import { EnumBadge } from '../general/CustomBadge';
import UserPersonalDetails from './UserPersonalDetails';
import { AuditLogCategoryEnum, AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { DoubleCheckDeleteModal } from '../general/DoubleCheckDeleteModal';

type EditingCard = 'userDetails' | 'security' | 'preferences' | null;

export default function UserDetailsComponent({ userId }: { userId: string }) {
  const router = useRouter();
  const { data: user, isLoading, isError } = useAdminUser(userId);

  const { mutate: updateDetails, isPending: isUpdatingDetails } = useUpdateUserDetails();
  const { mutate: updateSecurity, isPending: isUpdatingSecurity } = useUpdateUserSecurity();
  const { mutate: updatePreferences, isPending: isUpdatingPreferences } = useUpdateUserPreferences();

  const [editingCard, setEditingCard] = useState<EditingCard>(null);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const { mutate: restoreAccount, isPending: isRestoringAccount } = useRestorePrimaryUserAccount();
  const { mutate: deleteAccount, isPending: isDeletingAccount } = useDeletePrimaryUserAccount();

  const isPending = isUpdatingDetails || isUpdatingSecurity || isUpdatingPreferences;
  const isPendingDeletion = user?.userDeletionRequest?.status === 'PENDING';

  const [auditLogsPage, setAuditLogsPage] = useState(1);
  const [auditLogsLimit, setAuditLogsLimit] = useState(10);

  const { data: auditLogsResponse, isLoading: isAuditLogsLoading } = useAdminUserAuditLogsList(userId, {
    page: auditLogsPage,
    limit: auditLogsLimit,
  });

  const detailsForm = useForm<AdminUpdateUserDetailsInput>({
    resolver: zodResolver(AdminUpdateUserDetailsSchema),
  });

  const securityForm = useForm<AdminUpdateSecurityInput>({
    resolver: zodResolver(AdminUpdateSecuritySchema),
  });

  const preferencesForm = useForm<AdminUpdatePreferencesInput>({
    resolver: zodResolver(AdminUpdatePreferencesSchema),
  });

  if (isLoading) return <DataLoader />;
  if (isError || !user) return notFound();

  const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || '—';

  const startEdit = (card: EditingCard) => {
    setEditingCard(card);
    switch (card) {
      case 'userDetails':
        detailsForm.reset({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          phoneNumber: user.phoneNumber || '',
        });
        break;
      case 'security':
        securityForm.reset({
          twoFactorMethod: user.userAuth?.twoFactorMethod as AuthenticationMethodEnum,
        });
        break;
      case 'preferences':
        preferencesForm.reset({
          emailNotifications: !!user.notificationPreferences?.emailNotifications,
          textNotifications: !!user.notificationPreferences?.textNotifications,
          financialAlertNotifications: !!user.notificationPreferences?.financialAlertNotifications,
          monthlyReportNotifications: !!user.notificationPreferences?.monthlyReportNotifications,
        });
        break;
    }
  };

  const cancelEdit = () => setEditingCard(null);

  const saveEdit = () => {
    const onSuccess = () => setEditingCard(null);
    switch (editingCard) {
      case 'userDetails':
        return detailsForm.handleSubmit((data) => updateDetails({ userId, data }, { onSuccess }))();
      case 'security':
        return securityForm.handleSubmit((data) => updateSecurity({ userId, data }, { onSuccess }))();
      case 'preferences':
        return preferencesForm.handleSubmit((data) => updatePreferences({ userId, data }, { onSuccess }))();
    }
  };

  const handleActionConfirm = () => {
    const onSuccess = () => {
      setIsActionDialogOpen(false);
    };

    if (isPendingDeletion) {
      restoreAccount(userId, { onSuccess });
    } else {
      deleteAccount(userId, { onSuccess });
    }
  };

  const handleAuditLogsPaginationChange = (newPage: number, newLimit: number) => {
    setAuditLogsPage(newPage);
    if (newLimit !== auditLogsLimit) setAuditLogsLimit(newLimit);
  };

  return (
    <div className='space-y-6'>
      <div>
        <Button variant='ghost' onClick={() => router.push('/users')} className='mb-2'>
          <ArrowLeft className='h-4 w-4' />
          Back to Users
        </Button>
        <div>
          <div className='flex items-center gap-4'>
            <h2 className='text-3xl font-bold tracking-tight'>{name}</h2>
            <EnumBadge value={isPendingDeletion ? 'PENDING_DELETION' : 'ACTIVE'} />
          </div>
          <p className='text-muted-foreground'>
            {user.email} &middot; {user.phoneNumber || 'No phone'}
          </p>
        </div>
      </div>

      <UserPersonalDetails
        user={user}
        editingCard={editingCard}
        onStartEdit={startEdit}
        onCancelEdit={cancelEdit}
        onSaveEdit={saveEdit}
        isPending={isPending}
        detailsForm={detailsForm}
        securityForm={securityForm}
        preferencesForm={preferencesForm}
      />

      <Card>
        <CardHeader>
          <CardTitle className='text-xl'>Delegates ({user.invitedDelegates?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomTable
            data={user.invitedDelegates || []}
            columns={[
              {
                accessorKey: 'name',
                header: 'Name',
                cell: ({ row }) => {
                  const dUser = row.original.user;
                  if (!dUser) return '—';
                  return [dUser.firstName, dUser.lastName].filter(Boolean).join(' ') || dUser.email;
                },
              },
              { accessorKey: 'relationship', header: 'Relationship' },
              {
                accessorKey: 'permissionLevel',
                header: 'Permission',
                cell: ({ row }) => <EnumBadge value={row.original.permissionLevel} />,
              },
              {
                accessorKey: 'status',
                header: 'Status',
                cell: ({ row }) => {
                  const isPendingDeletion = row.original.user?.userDeletionRequest?.status === 'PENDING';
                  return <EnumBadge value={isPendingDeletion ? 'PENDING_DELETION' : row.original.status} />;
                },
              },
            ]}
            onRowClick={(row) => router.push(`/users/${userId}/delegates/${row.id}`)}
            emptyState={<div className='p-4 text-center text-muted-foreground'>No delegates found.</div>}
            className='bg-transparent border-none'
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className='text-xl'>Audit Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {isAuditLogsLoading ? (
            <DataLoader />
          ) : (
            <CustomTable
              data={auditLogsResponse?.data || []}
              columns={[
                {
                  accessorKey: 'createdAt',
                  header: 'Date & Time',
                  cell: ({ row }) => format(new Date(row.original.createdAt), 'PPpp'),
                },
                {
                  accessorKey: 'activity',
                  header: 'Action',
                  cell: ({ row }) => <EnumBadge value={row.original.activity as AuditLogCategoryEnum} />,
                },
                {
                  accessorKey: 'category',
                  header: 'Category',
                  cell: ({ row }) => <EnumBadge value={row.original.category as AuditLogCategoryEnum} />,
                },
                {
                  accessorKey: 'actor',
                  header: 'Actor',
                  cell: ({ row }) => {
                    const actor = row.original.actorUser;
                    if (!actor) return '—';
                    const name = [actor.firstName, actor.lastName].filter(Boolean).join(' ') || actor.email || actor.id;
                    const role = actor.userAuth?.role;
                    return (
                      <div className='flex flex-col'>
                        <span>{name}</span>
                        {role ? <span className='text-xs text-muted-foreground'>{role}</span> : null}
                      </div>
                    );
                  },
                },
                {
                  accessorKey: 'targetUser',
                  header: 'Target User',
                  cell: ({ row }) => {
                    const target = row.original.targetUser;
                    if (!target) return '—';
                    const name =
                      [target.firstName, target.lastName].filter(Boolean).join(' ') || target.email || target.id;
                    return name;
                  },
                },
                {
                  accessorKey: 'location',
                  header: 'Location',
                  cell: ({ row }) => {
                    const location = row.original.location;
                    if (!location) return '—';
                    return location;
                  },
                },
              ]}
              emptyState={
                <div className='p-4 text-center text-muted-foreground'>No audit logs found for this user yet.</div>
              }
              enableSorting
              enablePagination
              paginationMode='server'
              currentPage={auditLogsPage}
              pageSize={auditLogsLimit}
              totalCount={auditLogsResponse?.totalCount || 0}
              onPaginationChange={handleAuditLogsPaginationChange}
              className='bg-transparent border-none'
            />
          )}
        </CardContent>
      </Card>

      <Accordion type='single' collapsible className='w-full'>
        <AccordionItem value='danger-zone' className='border-destructive/50 border rounded-xl px-4 bg-card shadow-sm'>
          <AccordionTrigger className='text-destructive hover:no-underline py-6'>
            <span className='text-lg font-semibold leading-none tracking-tight'>Danger Zone</span>
          </AccordionTrigger>
          <AccordionContent className='pb-6'>
            <div className='flex flex-row items-center justify-between gap-4'>
              <div className='flex flex-col'>
                <span className='font-medium'>{isPendingDeletion ? 'Restore User Account' : 'Delete User'}</span>
                <span className='text-sm text-muted-foreground'>
                  {isPendingDeletion
                    ? 'This user account is currently scheduled for deletion. Restoring it will cancel the deletion process.'
                    : 'Once you delete a user, the user will immediately lose access to their account. The account will be deleted from the system after 15 days. You can restore the account within this period.'}
                </span>
              </div>
              <Button
                variant={isPendingDeletion ? 'default' : 'destructive'}
                onClick={() => setIsActionDialogOpen(true)}
              >
                {isPendingDeletion ? 'Restore Account' : 'Delete User'}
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
        entityName='User'
        expectedInput={isPendingDeletion ? 'RESTORE' : user.email || ''}
        confirmText={isPendingDeletion ? 'Restore Account' : 'Delete'}
        isDelete={!isPendingDeletion}
      />

      <div className='text-sm text-muted-foreground'>
        Member since: {format(new Date(user.createdAt), 'MMMM d, yyyy')}
      </div>
    </div>
  );
}
