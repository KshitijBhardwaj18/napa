'use client';
import React from 'react';
import { cn } from '@repo/ui/lib/utils';
import { Card, CardContent } from '@repo/ui/components/card';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';

interface StepItemProps {
  number: number;
  title: string;
  description: string;
  isActive: boolean;
}

const StepItem = ({ number, title, description, isActive }: StepItemProps) => {
  return (
    <Card className='shadow-none border py-4 gap-2'>
      <CardContent>
        <div className='flex items-center gap-4'>
          <div
            className={cn(
              'size-10 rounded-full flex items-center justify-center font-bold',
              isActive ? 'bg-primary text-white' : 'bg-secondary/10 text-primary',
            )}
          >
            {number}
          </div>

          <div>
            <h2 className='text-xl font-semibold text-primary'>{title}</h2>
            <p className='text-muted-foreground font-medium'>{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const GettingStartedSection = () => {
  const user = useAuth();

  const isFullAccessDelegate =
    user?.role === UserRoleEnum.DELEGATE && user?.delegate?.permissionLevel === DelegatePermissionLevelEnum.EDIT_ACCESS;

  const steps = [
    {
      number: 1,
      title: `Add ${isFullAccessDelegate ? "Account Owner's" : 'Your'} Accounts`,
      description: `Connect ${isFullAccessDelegate ? '' : 'your'} bank accounts, credit cards, and investments to get started.`,
      isActive: true,
    },
    {
      number: 2,
      title: `View ${isFullAccessDelegate ? '' : ' Your'} Financial Summary`,
      description: `See all ${isFullAccessDelegate ? 'managed' : 'your'} accounts in one place and track ${isFullAccessDelegate ? 'the' : 'your'} net worth.`,
      isActive: false,
    },
    {
      number: 3,
      title: `Monitor ${isFullAccessDelegate ? '' : ' Your'} Financial Health`,
      description: `Get personalized insights and recommendations to improve ${isFullAccessDelegate ? "the account owner's" : 'your'} financial wellness.`,
      isActive: false,
    },
  ];

  return (
    <div className='space-y-2'>
      <h2 className='text-xl font-semibold text-primary tracking-tight'>Getting Started</h2>
      <div className='space-y-4'>
        {steps.map((step) => (
          <StepItem key={step.number} {...step} />
        ))}
      </div>
    </div>
  );
};

export default GettingStartedSection;
