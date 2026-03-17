import InitialChatPage from '@/components/chat/InitialChatPage';
import { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'AI Assistant | Sentinel',
  description: 'AI Assistant | Sentinel',
};

const AIAssistantPage = () => {
  return <InitialChatPage />;
};

export default AIAssistantPage;
