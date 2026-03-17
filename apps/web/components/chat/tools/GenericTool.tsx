import React, { memo } from 'react';
import ShinyText from '@/components/ShinyText';
import { ToolUIPart, DynamicToolUIPart } from 'ai';
import { Loader2 } from 'lucide-react';

export type ToolProps = {
  tool: ToolUIPart | DynamicToolUIPart;
};

const PureGenericTool = ({ tool }: ToolProps) => {
  if (!tool.input) {
    return null;
  }

  const isLoading = tool.state === 'input-streaming' || tool.state === 'input-available';

  if (!isLoading) {
    return null;
  }

  return (
    <div className='my-1 flex w-fit items-center gap-2 rounded-md text-sm'>
      <Loader2 size={16} className='animate-spin text-muted-foreground' />
      <ShinyText text={`Gathering information, please wait...`} />
    </div>
  );
};

const GenericTool = memo(PureGenericTool, (prevProps, nextProps) => {
  if (JSON.stringify(prevProps.tool.input) !== JSON.stringify(nextProps.tool.input)) {
    return false;
  }
  if (prevProps.tool.state !== nextProps.tool.state) {
    return false;
  }
  if (prevProps.tool.type !== nextProps.tool.type) {
    return false;
  }
  return true;
});

export default GenericTool;
