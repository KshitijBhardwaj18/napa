import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Delegate Details | Sentinel',
  description: 'View and manage delegate details',
};

const DelegateDetailLayout = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default DelegateDetailLayout;
