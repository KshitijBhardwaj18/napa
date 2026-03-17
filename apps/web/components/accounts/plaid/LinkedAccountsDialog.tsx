import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { CircleCheckBig } from 'lucide-react';
import { enumToText } from '@/utils';
import { AccountType } from '@repo/shared-types/types';
import { useQueryClient } from '@tanstack/react-query';
import { accountsKeys } from '@/queries/accounts/accounts';
import { useRedirect } from '@/hooks/useRedirect';

interface LinkedAccountsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  newAccounts: AccountType[];
  duplicateAccounts: AccountType[];
}

const LinkedAccountsDialog = ({ isOpen, onClose, newAccounts, duplicateAccounts }: LinkedAccountsDialogProps) => {
  const { redirectToAccounts } = useRedirect();
  const queryClient = useQueryClient();

  const handleGoToAccounts = async () => {
    await queryClient.refetchQueries({ queryKey: accountsKeys.list(), exact: false });
    redirectToAccounts();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-2xl max-h[90vh] overflow-y-auto'>
        <DialogHeader className='flex flex-col items-center gap-4'>
          <div className='flex items-center gap-2 bg-green-100 rounded-full p-4'>
            <CircleCheckBig className='size-6 text-green-600' />
          </div>
          <DialogTitle>{newAccounts.length || 0} new accounts linked successfully.</DialogTitle>
        </DialogHeader>
        <div className='space-y-4'>
          <div className='space-y-2'>
            <p>Newly Linked Accounts:</p>
            <div className='flex flex-col gap-2 bg-secondary/10 rounded-lg p-4 border border-secondary/20'>
              {newAccounts && newAccounts.length > 0 ? (
                newAccounts.map((account) => {
                  const type = enumToText(account.type.toUpperCase(), false);
                  const subtype = enumToText(account.subtype.toUpperCase(), false);
                  return (
                    <ul key={account.id} className='list-disc list-inside'>
                      <li>
                        {account.plaidAccount?.accountName} - {type} - {subtype}
                      </li>
                    </ul>
                  );
                })
              ) : (
                <p className='text-primary text-lg text-center'>No new accounts linked.</p>
              )}
            </div>
          </div>
          {duplicateAccounts && duplicateAccounts.length > 0 && (
            <div className='space-y-2'>
              <p>Already Linked Accounts:</p>
              <div className='flex flex-col gap-2 bg-secondary/10 rounded-lg p-4 border border-secondary/20'>
                {duplicateAccounts.map((account) => {
                  const subtype = enumToText(account.subtype.toUpperCase(), false);
                  const type = enumToText(account.type.toUpperCase(), false);
                  return (
                    <ul key={account.id} className='list-disc list-inside'>
                      <li>
                        {account.plaidAccount?.accountName} - {type} - {subtype}
                      </li>
                    </ul>
                  );
                })}
              </div>
            </div>
          )}
          <Button onClick={handleGoToAccounts} className='w-full mt-4' size='lg'>
            View Accounts
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LinkedAccountsDialog;
