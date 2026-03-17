'use client';

import { ChatSidebar } from '@/components/chat/ChatSidebar';
import AITermsGuard from '@/components/chat/AITermsGuard';
import React from 'react';

const AiAssistantLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AITermsGuard>
      <div className='flex h-full w-full'>
        <div className='2xl:w-[20%] w-[25%]'>
          <ChatSidebar />
        </div>
        <div className='min-w-0 flex-1'>{children}</div>
      </div>
    </AITermsGuard>
  );
};

export default AiAssistantLayout;
