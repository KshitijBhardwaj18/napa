import React from 'react';
import { cn } from '@repo/ui/lib/utils';
import { UIMessage } from 'ai';
import AttachmentView from '../AttachmentView';

const UserMessage = ({ message, compact = false }: { message: UIMessage; compact?: boolean }) => {
  return (
    <div className='flex w-full justify-end gap-3 '>
      <div className={cn('flex flex-col gap-1', 'items-end w-full', compact ? 'max-w-4/5' : 'max-w-1/2')}>
        <div
          className={
            'bg-secondary text-secondary-foreground rounded-lg rounded-tr-none px-4 py-3 flex items-center justify-center'
          }
        >
          <div className='whitespace-pre-wrap text-sm'>
            {message.parts?.map((part, index) => {
              if (part.type === 'text') {
                return <div key={index}>{part.text}</div>;
              }
            })}
            <AttachmentView attachments={[...(message.parts?.filter((part) => part.type === 'file') ?? [])]} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserMessage;
