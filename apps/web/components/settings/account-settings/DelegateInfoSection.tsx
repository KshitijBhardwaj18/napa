import React from 'react';
import { Label } from '@repo/ui/components/label';
import { Card } from '@repo/ui/components/card';
import { EnumBadge } from '@/components/general/CustomBadge';
import { CircleHelp } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@repo/ui/components/tooltip';
import { delegateTooltipContent } from '@/helpers/delegate.helpers';
import { useGetDelegateProfile } from '@/queries/settings';
import { DataLoader } from '@/components/general/DataLoader';
import { convertDateToMMDDYYYY } from '@/utils';

export const DelegateInfoSection: React.FC = () => {
  const { data: delegateData, isLoading } = useGetDelegateProfile(true);

  if (isLoading) {
    return <DataLoader message='Loading delegate info...' />;
  }

  if (!delegateData) return null;

  return (
    <div className='space-y-2'>
      <h3 className='text-primary text-sm font-semibold'>Your Delegate Information</h3>
      <Card className='shadow-none px-4'>
        <div className='grid gap-4 grid-cols-5'>
          <div className='space-y-2'>
            <Label className='text-primary'>Email</Label>
            <div className='text-sm'>{delegateData.user?.email || '-'}</div>
          </div>
          <div className='space-y-2'>
            <Label className='text-primary'>Mobile Phone Number</Label>
            <div className='text-sm'>{delegateData.user?.phoneNumber || '-'}</div>
          </div>
          <div className='space-y-2'>
            <Label className='text-primary'>Access Granted</Label>
            <div className='text-sm'>{convertDateToMMDDYYYY(delegateData.invitedAt)}</div>
          </div>
          <div className='space-y-2'>
            <Label className='text-primary flex items-center gap-1'>
              Permission Level
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CircleHelp className='size-3.5 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className='max-w-xs text-xs'>{delegateTooltipContent[delegateData.permissionLevel]}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <EnumBadge value={delegateData.permissionLevel} />
          </div>
          <div className='space-y-2'>
            <Label className='text-primary'>Status</Label>
            <EnumBadge value={delegateData.status} />
          </div>
        </div>
      </Card>
    </div>
  );
};
