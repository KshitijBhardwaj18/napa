import React, { useRef, useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';
import { UIMessage, UseChatHelpers } from '@ai-sdk/react';
import { useIsMobile } from '@repo/ui/hooks/use-mobile';
import { useChatTransition } from '@/hooks/useChatTransition';
import LoadingButton from '../general/LoadingButton';

interface ChatInputProps {
  isSubmitting: boolean;
  onSubmit: (messageText?: string) => void;
  query: string;
  setQuery: (query: string) => void;
  initialPage?: boolean;
  onStop?: UseChatHelpers<UIMessage>['stop'];
}

const ChatInput: React.FC<ChatInputProps> = ({ isSubmitting, onSubmit, initialPage, query, setQuery }) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isMobile = useIsMobile();
  const { clearTransition } = useChatTransition();
  const [hasValue, setHasValue] = useState(!!query);

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;

      setHasValue(!!textarea.value.trim());
    }
  };

  const handleSubmit = async () => {
    const value = textareaRef.current?.value.trim();
    if (!value) return;
    setQuery(value);

    if (initialPage) {
      onSubmit(value);
      return;
    }
    clearTransition();
    onSubmit(value);
    if (textareaRef.current) {
      textareaRef.current.value = '';
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea && textarea.value !== query) {
      textarea.value = query;
      adjustHeight();
    }
    setHasValue(!!query.trim());
  }, [query]);

  useEffect(() => {
    if (!isSubmitting && !isMobile && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isSubmitting, isMobile]);

  return (
    <div className='flex w-full flex-col gap-2'>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className='w-full bg-muted/40 flex justify-between items-end gap-2'
      >
        <textarea
          ref={textareaRef}
          disabled={isSubmitting}
          rows={1}
          defaultValue={query}
          onInput={adjustHeight}
          onKeyDown={handleKeyPress}
          placeholder='Type your question...'
          className={cn(
            'w-full resize-none bg-muted h-11 p-3 text-sm placeholder:text-muted-foreground rounded-lg outline-none max-h-50',
            isSubmitting && 'cursor-not-allowed opacity-50',
          )}
        />
        <LoadingButton
          className='h-11'
          size={'lg'}
          isLoading={isSubmitting}
          showChildren={false}
          onClick={handleSubmit}
          disabled={isSubmitting || !hasValue}
        >
          <Send className='size-4.5' />
        </LoadingButton>
      </form>

      <p className='text-center text-sm text-muted-foreground font-semibold'>
        AI can make mistakes. Verify important info.
      </p>
    </div>
  );
};

export default ChatInput;
