'use client';
import React from 'react';
import { useChatTransition } from '@/hooks/useChatTransition';
import { useSearchParams } from 'next/navigation';
import { useCreateChat } from '@/queries/chat';
import Greeting from './Greeting';
import { useEffect } from 'react';
import { useRedirect } from '@/hooks/useRedirect';

const InitialChatPage = () => {
  const { setQuery, query, setChatId } = useChatTransition();
  const searchParams = useSearchParams();
  const { mutate: createChat, isPending: isCreatingChat } = useCreateChat();
  const { redirectToChat } = useRedirect();

  const handleSubmit = async (messageText?: string) => {
    if (messageText) {
      setQuery(messageText);
    }
    createChat(undefined, {
      onSuccess: (data) => {
        setChatId(data.id);
        redirectToChat(data.id);
      },
    });
  };

  useEffect(() => {
    if (searchParams.get('query')) {
      setQuery(searchParams.get('query') || '');
    }
  }, [searchParams]);

  return <Greeting query={query} setQuery={setQuery} isSubmitting={isCreatingChat} handleSubmit={handleSubmit} />;
};

export default InitialChatPage;
