import ChatPage from '@/components/chat/ChatPage';
import { ChatService } from '@/services';
import { UIDataTypes, UIMessage, UIMessagePart, UITools } from 'ai';
import { formatISO } from 'date-fns';
import { notFound } from 'next/navigation';
import React from 'react';

const ChatItemPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  let uiMessages: UIMessage[] = [];
  try {
    const chat = await ChatService.getChatWithMessages(id);
    if (!chat) {
      return notFound();
    }
    uiMessages = chat.chatMessages.map((message) => ({
      id: message.id,
      role: message.role as 'system' | 'user' | 'assistant',
      parts: message.parts as UIMessagePart<UIDataTypes, UITools>[],
      metadata: {
        createdAt: formatISO(message.createdAt),
      },
    }));
  } catch (error) {
    return notFound();
  }
  return <ChatPage id={id} initialMessages={uiMessages} />;
};

export default ChatItemPage;
