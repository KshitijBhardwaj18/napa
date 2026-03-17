'use client';
import { useAuth } from '@/contexts/AuthContext';
import React from 'react';
import NotFound from '@/app/not-found';

const RoleWrapper = ({ children, roles }: { children: React.ReactNode; roles: string[] }) => {
  const user = useAuth();
  if (!roles.includes(user?.role ?? '')) {
    return <NotFound />;
  }
  return <>{children}</>;
};

export default RoleWrapper;
