'use client';

import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { Card, CardContent } from '@repo/ui/components/card';
import { DelegatePermissionLevelEnum, DelegateStatusEnum } from '@repo/shared-types/enums';
import { EnumBadge } from '../general/CustomBadge';
import CustomTooltip from '../CustomTooltip';
import { delegateTooltipContent } from '@/helpers/delegate.helpers';
import { DelegateType } from '@repo/shared-types/types';
import { format } from 'date-fns';
import PureAccessLevel from './invite/PureAccessLevel';
import EditDelegateButton from './actions/EditDelegateButton';
import DeleteDelegateButton from './actions/DeleteDelegateButton';

export interface DelegateCardProps {
  delegate: DelegateType;
  onEditDelegate: (delegate: DelegateType) => void;
  onDeleteDelegate: (delegate: DelegateType) => void;
}

const DelegateCard = ({ delegate, onEditDelegate, onDeleteDelegate }: DelegateCardProps) => {
  const isEditable = delegate.status === DelegateStatusEnum.PENDING;
  const name = `${delegate.user?.firstName} ${delegate.user?.lastName}`;
  const email = delegate.user?.email;
  const phoneNumber = delegate.user?.phoneNumber;
  const status = delegate.status as DelegateStatusEnum;
  const permissionLevel = delegate.permissionLevel as DelegatePermissionLevelEnum;
  const relationship = delegate.relationship;
  const invitedDate = delegate.invitedAt ? format(delegate.invitedAt, 'MMM d, yyyy') : '-';

  const [openAccessLevel, setOpenAccessLevel] = useState(false);
  const [selectedPermissionLevel, setSelectedPermissionLevel] = useState<DelegatePermissionLevelEnum | null>(
    permissionLevel,
  );

  return (
    <Card className='w-full'>
      <CardContent className='space-y-3'>
        {/* Header with name, email and status badge */}
        <div className='flex items-start justify-between'>
          <div>
            <h3 className='text-lg font-semibold text-primary'>{name}</h3>
            <div className='space-y-1'>
              <p className='text-sm'>Email: {email}</p>
              {phoneNumber && <p className='text-sm'>Phone Number: {phoneNumber}</p>}
            </div>
          </div>
          <EnumBadge value={status} />
        </div>

        <EnumBadge
          value={permissionLevel}
          icon={
            <CustomTooltip className='max-w-[200px]' content={delegateTooltipContent[permissionLevel]}>
              <span className='inline-flex cursor-pointer' aria-label='Permission level information'>
                <Info className='size-3.5' />
              </span>
            </CustomTooltip>
          }
          iconPosition='right'
        />

        {/* Relationship */}
        <p className='text-sm text-muted-foreground'>
          Relationship: <span className='text-foreground'>{relationship}</span>
        </p>

        {/* Invited date */}
        <div className='text-sm'>
          <p className='text-xs text-muted-foreground'>Invited</p>
          <p className='text-foreground'>{invitedDate}</p>
        </div>

        {/* Action buttons */}
        <div className='flex gap-3 pt-2'>
          <EditDelegateButton
            isEditable={isEditable}
            onEditDelegate={() => {
              if (isEditable) {
                onEditDelegate(delegate);
              } else {
                setOpenAccessLevel(true);
              }
            }}
          />
          <DeleteDelegateButton isEditable={isEditable} onDeleteDelegate={() => onDeleteDelegate(delegate)} />
        </div>
      </CardContent>
      <PureAccessLevel
        open={openAccessLevel}
        onClose={() => setOpenAccessLevel(false)}
        permissionLevel={selectedPermissionLevel || permissionLevel}
        setPermissionLevel={setSelectedPermissionLevel}
        delegate={delegate}
      />
    </Card>
  );
};

export default DelegateCard;
