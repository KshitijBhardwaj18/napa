import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Users | Sentinel',
  description: 'Manage admin users',
};

const AdminUsersLayout = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default AdminUsersLayout;
