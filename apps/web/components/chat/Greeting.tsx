import React from 'react';
import ChatInput from './ChatInput';
import { Logo } from '../icons';
import { Button } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';

type GreetingProps = {
  query: string;
  setQuery: (query: string) => void;
  isSubmitting: boolean;
  handleSubmit: (messageText?: string) => void;
  compact?: boolean;
};

const quickActions = [
  'Summarize my finances this month',
  'Show my spending trends',
  'How do I add an account?',
  'What are delegates?',
];

const Greeting = ({ query, setQuery, isSubmitting, handleSubmit, compact = false }: GreetingProps) => {
  const actionsToRender = compact ? quickActions.slice(0, 3) : quickActions;
  return (
    <div
      className={cn(
        'relative h-full w-full flex flex-col items-center justify-center pb-40',
        compact ? 'px-6' : '2xl:px-60 px-10',
      )}
    >
      <div className='w-full space-y-4 text-center'>
        <div className='flex flex-col items-center text-center gap-4'>
          <div className='flex items-center justify-center rounded-full border-2 border-secondary bg-background shadow-[0_5px_24px_rgba(59,130,246,0.4),0_8px_48px_rgba(59,130,246,0.2)] size-24'>
            <Logo className='size-16' />
          </div>

          <h1 className='font-medium text-foreground text-2xl'>
            {compact ? "Hi, I'm here to help." : "👋 Hi there, I'm Sentinel AI"}
          </h1>
        </div>

        <p className='text-muted-foreground'>I can explain alerts, summarize your finances, and help with reports.</p>

        <div className='w-full space-y-3'>
          <p className='text-muted-foreground'>Try asking:</p>

          <div className={cn('grid gap-4', compact ? 'grid-cols-1' : 'grid-cols-2')}>
            {actionsToRender.map((text) => (
              <Button
                key={text}
                onClick={() => setQuery(text)}
                className='rounded-lg border-2 border-secondary/20 text-primary h-auto py-2 hover:bg-secondary/5 shadow-none'
                variant='outline'
                size='sm'
              >
                {text}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className='absolute bottom-0 left-0 right-0 flex justify-center border-t bg-background p-4 w-full'>
        <ChatInput query={query} setQuery={setQuery} isSubmitting={isSubmitting} onSubmit={handleSubmit} initialPage />
      </div>
    </div>
  );
};

export default Greeting;
