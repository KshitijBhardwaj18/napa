'use client';

import React, { useState } from 'react';
import DelegateCard from './DelegateCard';
import { FolderX } from 'lucide-react';
import DelegateInvitation from './invite/DelegateInvitation';
import { useDelegates, useRevokeDelegate } from '@/queries/delegate';
import { DataLoader } from '../general/DataLoader';
import EmptyMessage from '../general/EmptyMessage';
import InviteSuccess from './invite/InviteSuccess';
import { DelegateType } from '@repo/shared-types/types';
import { CustomAlertDialog } from '../general/CustomAlertDialog';
import { DelegateStatusEnum } from '@repo/shared-types/enums';
import AddNewDelegateButton from './actions/AddNewDelegateButton';

const DelegatesList = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: delegates, isLoading } = useDelegates();
  const { mutate: revokeDelegate, isPending: isRevokingDelegate, error: revokeDelegateError } = useRevokeDelegate();

  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedDelegate, setSelectedDelegate] = useState<DelegateType | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const MAX_DELEGATES = 5;
  const isMaxDelegatesReached = delegates && delegates.length >= MAX_DELEGATES;

  const onEditDelegate = (delegate: DelegateType) => {
    setSelectedDelegate(delegate);
    setIsOpen(true);
  };

  const handleDeleteDelegate = () => {
    if (!selectedDelegate) return;
    revokeDelegate(selectedDelegate?.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        setSelectedDelegate(null);
      },
    });
  };

  const onDeleteDelegate = (delegate: DelegateType) => {
    setSelectedDelegate(delegate);
    setDeleteOpen(true);
  };

  const isEditable = selectedDelegate?.status === DelegateStatusEnum.PENDING;
  const activeDelegates = delegates?.filter((delegate) => delegate.status === DelegateStatusEnum.ACTIVE);
  const pendingDelegates = delegates?.filter((delegate) => delegate.status === DelegateStatusEnum.PENDING);

  return (
    <div className='w-full space-y-4'>
      <div className='flex items-center justify-between'>
        <div>
          <p>
            {isLoading
              ? 'Loading delegates...'
              : `You have ${activeDelegates?.length || 0} active delegates ${pendingDelegates?.length && pendingDelegates?.length > 0 ? `(${pendingDelegates?.length} pending invitations)` : ''}`}
          </p>
          {isMaxDelegatesReached && <p>(Maximum limit reached)</p>}
        </div>
        <AddNewDelegateButton
          isMaxDelegatesReached={isMaxDelegatesReached ?? false}
          setIsOpen={setIsOpen}
          maxDelegates={MAX_DELEGATES}
        />
      </div>
      <div className='space-y-4'>
        {isLoading ? (
          <DataLoader message='Loading delegates...' />
        ) : delegates && delegates.length > 0 ? (
          delegates.map((delegate) => {
            return (
              <DelegateCard
                key={delegate.id}
                delegate={delegate}
                onEditDelegate={onEditDelegate}
                onDeleteDelegate={onDeleteDelegate}
              />
            );
          })
        ) : (
          <EmptyMessage
            message='No delegates found'
            description="You don't have any delegates yet. Add a new delegate to get started."
            icon={<FolderX className='size-10 text-muted-foreground' />}
          />
        )}
      </div>
      <DelegateInvitation
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSelectedDelegate(null);
        }}
        setIsSuccess={setIsSuccess}
        delegate={selectedDelegate}
      />
      {isSuccess && (
        <InviteSuccess
          isOpen={isSuccess}
          onClose={() => {
            setSelectedDelegate(null);
            setIsSuccess(false);
          }}
          onViewDelegates={() => {
            setSelectedDelegate(null);
            setIsOpen(false);
            setIsSuccess(false);
          }}
          onAddAnother={() => {
            setSelectedDelegate(null);
            setIsOpen(true);
            setIsSuccess(false);
          }}
        />
      )}
      {deleteOpen && selectedDelegate && (
        <CustomAlertDialog
          isOpen={deleteOpen}
          onClose={() => {
            setDeleteOpen(false);
            setSelectedDelegate(null);
          }}
          onConfirm={handleDeleteDelegate}
          error={revokeDelegateError?.message}
          isLoading={isRevokingDelegate}
          title={isEditable ? 'Cancel Invitation' : 'Revoke Access'}
          description={
            isEditable
              ? 'Are you sure you want to cancel this invitation? This action cannot be undone.'
              : 'Are you sure you want to revoke access to this delegate? Once revoked, this delegate will lose access to all of your financial information in this application. You can re-invite them later if needed.'
          }
          cancelText='Close'
          confirmText={isEditable ? 'Cancel Invitation' : 'Revoke Access'}
        />
      )}
    </div>
  );
};

export default DelegatesList;
