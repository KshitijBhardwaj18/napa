import UserMessage from './message/UserMessage';
import AIMessage from './message/AIMessage';
import { UIMessage } from 'ai';

interface ChatMessageProps {
  message: UIMessage;
  showLoading: boolean;
  compact?: boolean;
}

function PureChatMessage({ message, showLoading, compact = false }: ChatMessageProps) {
  if (message.role === 'user') {
    return <UserMessage message={message} compact={compact} />;
  } else {
    return <AIMessage message={message} showLoading={showLoading} compact={compact} />;
  }
}

export const ChatMessage = PureChatMessage;
