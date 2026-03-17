import AssistantWidget from '@/components/chat/widget/AssistantWidget';
import { DocumentAcceptanceGuard } from '@/components/DocumentAcceptanceGuard';
import { AuthProvider } from '@/contexts/AuthContext';
import React from 'react';

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthProvider>
      {children}
      <DocumentAcceptanceGuard />
      <AssistantWidget isDraggable={true} />
    </AuthProvider>
  );
};

export default MainLayout;
