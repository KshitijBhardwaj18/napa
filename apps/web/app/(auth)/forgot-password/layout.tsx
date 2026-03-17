import React from 'react';
import TopNavbar from '@/components/layout/TopNavbar';

const ForgotPasswordLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='flex min-h-dvh flex-col bg-background w-full'>
      <TopNavbar showLogo={true} />
      <div className='flex-1 flex items-center justify-center w-full'>{children}</div>
    </div>
  );
};

export default ForgotPasswordLayout;
