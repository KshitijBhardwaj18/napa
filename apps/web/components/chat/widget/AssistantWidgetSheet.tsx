'use client';

import React, { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@repo/ui/components/sheet';
import { Logo } from '@/components/icons/logo';
import { Maximize2, X } from 'lucide-react';
import Greeting from '../Greeting';
import { Button } from '@repo/ui/components/button';
import { useCreateChat } from '@/queries';
import { useChatTransition } from '@/hooks/useChatTransition';
import { useRedirect } from '@/hooks/useRedirect';
import ChatPage from '../ChatPage';

interface AssistantSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const AssistantSheet = ({ isOpen, onOpenChange }: AssistantSheetProps) => {
  const { redirectToAIAssistant, redirectToChat } = useRedirect();

  const { setQuery, query, setChatId } = useChatTransition();
  const { mutate: createChat, isPending: isCreatingChat } = useCreateChat();
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  const handleExpand = () => {
    onOpenChange(false);
    if (currentChatId) {
      redirectToChat(currentChatId);
    } else {
      redirectToAIAssistant();
    }
  };

  const handleSubmit = async (messageText?: string) => {
    if (messageText) {
      setQuery(messageText);
    }
    createChat(undefined, {
      onSuccess: (data) => {
        setChatId(data.id);
        setCurrentChatId(data.id);
      },
    });
  };

  useEffect(() => {
    if (!isOpen && currentChatId) {
      setCurrentChatId(null);
    }
  }, [isOpen]);

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side='right' className='overflow-hidden p-0 min-w-lg gap-0' showCloseButton={false}>
        <SheetHeader className='border-b gap-4'>
          <div className='flex items-center justify-between'>
            <Button className='flex items-center gap-2 w-28 font-semibold text-sm rounded-lg' onClick={handleExpand}>
              <Maximize2 className='size-4' />
              Expand
            </Button>

            <Button onClick={() => onOpenChange(false)} variant='outline' size='icon' className='rounded-xl'>
              <X className='size-4' />
              <span className='sr-only'>Close</span>
            </Button>
          </div>
          <div className='flex items-start gap-3'>
            <div className='rounded-full border-2 border-secondary p-2'>
              <Logo className='size-8' />
            </div>
            <div>
              <SheetTitle className='text-secondary text-lg font-medium'>AI Assistant</SheetTitle>
              <p className='text-muted-foreground text-sm'>Ask questions about your accounts, alerts, and reports.</p>
            </div>
          </div>
        </SheetHeader>

        <div className='h-full overflow-y-auto'>
          {currentChatId ? (
            <ChatPage id={currentChatId} initialMessages={[]} compact={true} />
          ) : (
            <Greeting
              query={query}
              setQuery={setQuery}
              isSubmitting={isCreatingChat}
              handleSubmit={handleSubmit}
              compact={true}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default AssistantSheet;
