'use client';

import React, { useEffect, useState } from 'react';
import { useAIConfirmationStatus } from '@/queries';
import { AIConfirmationDialog } from './AIConfirmationDialog';

interface AITermsGuardProps {
  children: React.ReactNode;
}

const AITermsGuard = ({ children }: AITermsGuardProps) => {
  const { data: confirmationStatus, isLoading } = useAIConfirmationStatus();
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    if (!isLoading && confirmationStatus && !confirmationStatus.hasConfirmed) {
      setShowDialog(true);
    }
  }, [isLoading, confirmationStatus]);

  return (
    <>
      {children}
      <AIConfirmationDialog isOpen={showDialog} onOpenChange={setShowDialog} />
    </>
  );
};

export default AITermsGuard;
