'use client';
import React from 'react';
import { signOut } from 'next-auth/react';
import { Button } from '@repo/ui/components/button';

const Logout = ({ className, callbackUrl }: { className?: string; callbackUrl?: string }) => {
  return (
    <Button variant='destructive' onClick={() => signOut({ callbackUrl })} className={className}>
      Log Out
    </Button>
  );
};

export default Logout;
