import React from 'react';
import ShinyText from '@/components/ShinyText';
import { Logo } from '../icons';

const MessageLoading = () => {
  return (
    <div className='flex max-w-full items-center justify-start gap-3'>
      <Logo className='size-10 p-1.5 rounded-full border border-secondary' />
      <ShinyText text='Sentinel AI is thinking...' className='font-medium' />
    </div>
  );
};

export default MessageLoading;
