import React from 'react';
import TopNavbar from '@/components/layout/TopNavbar';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login | Sentinel',
  description: 'Login to your Sentinel account',
};

const LoginLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='flex min-h-dvh flex-col bg-background w-full'>
      <TopNavbar showLogo={true} />
      <div className='flex-1 flex items-center justify-center w-full'>{children}</div>
    </div>
  );
};

export default LoginLayout;
