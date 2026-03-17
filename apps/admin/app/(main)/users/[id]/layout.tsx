import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'User Details | Sentinel',
  description: 'View and manage user details',
};

const UserDetailLayout = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default UserDetailLayout;
