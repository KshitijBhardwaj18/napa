'use client';

import React from 'react';
import { AppSidebar } from '@/components/AppSidebar';
import { AuthProvider } from '@/contexts/AuthContext';

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthProvider>
      <AppSidebar>{children}</AppSidebar>
    </AuthProvider>
  );
};

export default MainLayout;
