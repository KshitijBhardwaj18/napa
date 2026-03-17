import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useRef } from 'react';

interface ChatItemDropdownProps {
  handleRename: () => void;
  handleDelete: () => void;
}

const ChatItemDropdown = ({ handleRename, handleDelete }: ChatItemDropdownProps) => {
  const pendingActionRef = useRef<(() => void) | null>(null);

  const handleOpenChange = (open: boolean) => {
    if (!open && pendingActionRef.current) {
      pendingActionRef.current();
      pendingActionRef.current = null;
    }
  };

  const withPendingAction = (action: () => void) => () => {
    pendingActionRef.current = action;
  };

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <div className='cursor-pointer'>
          <MoreVertical className='size-4' />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent side='right' align='start'>
        <DropdownMenuItem onClick={withPendingAction(handleRename)}>
          <Pencil className='size-4' />
          <span>Rename</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={withPendingAction(handleDelete)}>
          <Trash2 className='text-destructive size-4' />
          <span className='text-destructive'>Delete</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ChatItemDropdown;
