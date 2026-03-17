'use client';

import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import React from 'react';
import { notFound } from 'next/navigation';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import AITermsGuard from '@/components/chat/AITermsGuard';

const AiAssistantLayout = ({ children }: { children: React.ReactNode }) => {
  const auth = useAuth();
  const isLimitedViewDelegate = auth.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;

  if (isLimitedViewDelegate) {
    return notFound();
  }

  return (
    <AITermsGuard>
      <div className='flex h-full w-full'>
        <div className='min-2xl:w-[20%] w-[25%]'>
          <ChatSidebar />
        </div>
        <div className='min-w-0 flex-1'>{children}</div>
      </div>
    </AITermsGuard>
  );
};

export default AiAssistantLayout;
