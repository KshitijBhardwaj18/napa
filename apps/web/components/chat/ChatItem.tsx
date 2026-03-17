import { Clock } from 'lucide-react';
import { memo, useState, useRef, useEffect } from 'react';
import { cn } from '@repo/ui/lib/utils';
import { ChatType } from '@repo/shared-types/types';
import { formatDistanceToNow } from 'date-fns';
import { useRedirect } from '@/hooks/useRedirect';
import ChatItemDropdown from './ChatItemDropdown';

const PureChatItem = ({
  chat,
  isActive,
  onRename,
  onDelete,
}: {
  chat: ChatType;
  isActive: boolean;
  onRename: (newTitle: string) => void;
  onDelete: () => void;
}) => {
  const { redirectToChat } = useRedirect();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(chat.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleClick = () => {
    if (!isEditing) {
      redirectToChat(chat.id);
    }
  };

  const handleRename = () => {
    setIsEditing(true);
    setEditTitle(chat.title);
  };

  const handleSave = () => {
    const trimmedTitle = editTitle.trim();
    if (trimmedTitle && trimmedTitle !== chat.title) {
      onRename(trimmedTitle);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(chat.title);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  return (
    <div
      className={cn(
        'rounded-xl border-2 p-3 transition-colors flex items-end justify-between',
        isActive ? 'border-secondary bg-secondary/20' : 'bg-background hover:bg-muted',
        !isEditing && 'cursor-pointer',
      )}
    >
      <div onClick={handleClick} className='space-y-2 flex-1 min-w-0'>
        {isEditing ? (
          <input
            ref={inputRef}
            type='text'
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className='text-sm w-full border border-secondary rounded outline-none border-none'
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <p className='text-sm truncate'>{chat.title}</p>
        )}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2 text-xs text-muted-foreground'>
            <div className='flex items-center gap-1'>
              <Clock className='size-3' />
              <span>{formatDistanceToNow(new Date(chat.updatedAt))}</span>
            </div>
            <span>{chat._count.chatMessages} messages</span>
          </div>
        </div>
      </div>
      <ChatItemDropdown handleRename={handleRename} handleDelete={onDelete} />
    </div>
  );
};

export const ChatItem = memo(PureChatItem);
