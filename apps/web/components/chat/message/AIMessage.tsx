import React from 'react';
import CustomMarkdown from '../CustomMarkdown';
import { UIMessage, isToolUIPart } from 'ai';
import GenericTool from '../tools/GenericTool';
import { Logo } from '@/components/icons';
import { cn } from '@repo/ui/lib/utils';

type AIMessageProps = {
  message: UIMessage;
  compact?: boolean;
  showLoading: boolean;
};

const AIMessage = ({ message, compact = false, showLoading = false }: AIMessageProps) => {
  if (showLoading) {
    return null;
  }
  return (
    <div className='flex items-start justify-start gap-3'>
      <Logo className='size-10 p-1.5 rounded-full border border-secondary' />
      <div
        className={cn(
          'flex flex-1 flex-col gap-1 items-start bg-muted w-full rounded-lg rounded-tl-none px-4 py-2',
          compact ? 'max-w-4/5' : 'max-w-1/2',
        )}
      >
        <div className={'w-full text-sm'}>
          {message.parts?.map((part, index) => {
            const { type } = part;
            if (type === 'reasoning') {
              return <CustomMarkdown key={index} className='text-sm italic' message={part.text} />;
            }
            if (type === 'text') {
              return <CustomMarkdown key={index} className='text-sm' message={part.text} />;
            }
            if (isToolUIPart(part)) {
              const toolInvocation = part;
              return <GenericTool key={index} tool={toolInvocation} />;
            }
          })}
        </div>
      </div>
    </div>
  );
};

export default AIMessage;
