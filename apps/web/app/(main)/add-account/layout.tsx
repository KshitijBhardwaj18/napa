'use client';
import TopNavbar from '@/components/layout/TopNavbar';
import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import React from 'react';
import { notFound } from 'next/navigation';

const AddAccountLayout = ({ children }: { children: React.ReactNode }) => {
  const user = useAuth();
  const canAddAccount = canUserPerformAction({
    acceptedPermissionLevels: [],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canAddAccount) return notFound();
  return (
    <div className='flex min-h-dvh flex-col bg-background w-full'>
      <TopNavbar showLogo={true} />
      {children}
    </div>
  );
};

export default AddAccountLayout;
