import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Users | Sentinel',
  description: 'Manage users and their details',
};

const UsersLayout = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default UsersLayout;
