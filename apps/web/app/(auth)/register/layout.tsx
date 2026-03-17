import React from 'react';
import TopNavbar from '@/components/layout/TopNavbar';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register | Sentinel',
  description: 'Register your account to start using Sentinel',
};

const RegisterLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='flex min-h-dvh flex-col bg-background w-full'>
      <TopNavbar showLogo={true} />
      <div className='flex items-center justify-center py-10 w-full'>{children}</div>
    </div>
  );
};

export default RegisterLayout;
