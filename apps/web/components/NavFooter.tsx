'use client';
import { useAuth } from '@/contexts/AuthContext';
import { Info, User } from 'lucide-react';
import { EnumBadge } from './general/CustomBadge';
import CustomTooltip from './CustomTooltip';
import { delegateTooltipContent } from '@/helpers/delegate.helpers';
import LogoutConfirmation from './LogoutConfirmation';

const NavFooter = () => {
  const user = useAuth();
  const userName = user?.firstName ? `${user.firstName} ${user.lastName}` : 'User';
  const permissionLevel = user?.delegate?.permissionLevel;

  return (
    <div className='w-full space-y-2 pb-2'>
      {permissionLevel && (
        <CustomTooltip content={delegateTooltipContent[permissionLevel]}>
          <EnumBadge
            icon={<Info className='size-4!' />}
            iconPosition='right'
            value={permissionLevel}
            className='w-full justify-center py-2'
          />
        </CustomTooltip>
      )}
      <div className='flex flex-col items-start justify-between gap-2'>
        <div className='bg-white shadow-sm rounded-lg w-full font-semibold p-3 text-sm flex items-center gap-2'>
          <User className='size-4' />
          {userName}
        </div>
        <LogoutConfirmation />
      </div>
    </div>
  );
};

export default NavFooter;
