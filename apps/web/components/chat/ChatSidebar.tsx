'use client';

import { ChatHistory } from '@/components/chat/ChatHistory';
import { PlusCircle, Info, Clock, Search } from 'lucide-react';
import { useRedirect } from '@/hooks/useRedirect';
import CustomTooltip from '../CustomTooltip';
import { Input } from '@repo/ui/components/input';
import { useState } from 'react';
import { Separator } from '@repo/ui/components/separator';
import { useCreateChat } from '@/queries/chat';
import { useChatTransition } from '@/hooks/useChatTransition';
import LoadingButton from '../general/LoadingButton';
import { useDebounce } from '@/hooks/useDebounce';

export function ChatSidebar() {
  const { redirectToChat } = useRedirect();

  const { setChatId } = useChatTransition();
  const { mutate: createChat, isPending: isCreatingChat } = useCreateChat();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery);

  const handleNewChat = () => {
    createChat(undefined, {
      onSuccess: (data) => {
        setChatId(data.id);
        redirectToChat(data.id);
      },
    });
  };

  return (
    <>
      <div className='bg-sidebar flex h-full shrink-0 flex-col overflow-hidden transition-all duration-500 ease-in-out border-r p-3'>
        <ChatHistoryHeader
          handleNewChat={handleNewChat}
          isCreatingChat={isCreatingChat}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <Separator className='my-3' />
        <div className='h-full flex-1 overflow-y-auto no-scrollbar'>
          <ChatHistory searchQuery={debouncedSearchQuery} />
        </div>
      </div>
    </>
  );
}

const ChatHistoryHeader = ({
  handleNewChat,
  isCreatingChat,
  searchQuery,
  setSearchQuery,
}: {
  handleNewChat: () => void;
  isCreatingChat: boolean;
  searchQuery: string;
  setSearchQuery: (searchQuery: string) => void;
}) => {
  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <Clock className='size-5' />
          <span className='text-lg font-medium'>Chat History</span>
        </div>
        <CustomTooltip
          content='This is your chat history. You can search for specific chats or conversations.'
          className='max-w-44'
        >
          <button type='button' aria-label='More information'>
            <Info className='size-4.5 text-muted-foreground' />
          </button>
        </CustomTooltip>
      </div>

      <div className='space-y-4'>
        <LoadingButton isLoading={isCreatingChat} onClick={handleNewChat} className='w-full rounded-lg'>
          <PlusCircle className='size-4.5' />
          New Chat
        </LoadingButton>
        <div className='relative'>
          <Input
            type='text'
            placeholder='Search chats...'
            className='w-full pl-9 rounded-lg bg-muted'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className='size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground' />
        </div>
      </div>
    </div>
  );
};
