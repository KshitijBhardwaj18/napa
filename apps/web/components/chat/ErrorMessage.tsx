import React from 'react';
import { Logo } from '../icons';

const ErrorMessage = ({ error }: { error: string }) => {
  return (
    <div className='flex max-w-full items-start justify-start gap-3 my-4'>
      <Logo className='size-10 p-1.5 rounded-full border border-secondary' />
      <div className='bg-destructive/10 text-destructive w-full rounded-md px-4 py-2'>
        I’m having a little trouble right now and couldn’t complete your request. Please try again later.
      </div>
    </div>
  );
};

export default ErrorMessage;
