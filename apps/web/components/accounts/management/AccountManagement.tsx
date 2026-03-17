import { useGetUserMetadata } from '@/queries/users/metadata';
import { CircleCheckBig, Filter, FolderX, Trash2, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import NewAccountButton from '@/components/accounts/actions/NewAccountButton';
import { Pills } from '@/components/common/Pills';
import AccountCard from '@/components/accounts/management/AccountCard';
import { useDeleteAccount, useGetAccounts } from '@/queries/accounts/accounts';
import { AccountType as AccountTypeType } from '@repo/shared-types/types';
import { DataLoader } from '@/components/general/DataLoader';
import EmptyMessage from '@/components/general/EmptyMessage';
import { CustomAlertDialog } from '@/components/general/CustomAlertDialog';
import HideBalanceButton from '@/components/accounts/actions/HideBalanceButton';
import ViewDetailsDialog from '@/components/accounts/details/ViewDetailsDialog';
import { accountTypeGroups } from '@/constants/mapping';
import { AccountTypeEnum } from '@repo/shared-types/enums';
import { getAccountTitle } from '@/helpers/account.helpers';
import { useRedirect } from '@/hooks/useRedirect';

interface AccountManagementProps {
  handleNewAccount: () => void;
}

const AccountManagement = ({ handleNewAccount }: AccountManagementProps) => {
  const { redirectToEditAccount } = useRedirect();
  const { data: userMetadata } = useGetUserMetadata();
  const [showBalance, setShowBalance] = useState(userMetadata?.showBalance ?? true);

  const [selectedAccountType, setSelectedAccountType] = useState('all');
  const { data: accounts, isLoading } = useGetAccounts();
  const [showPlaidSuccess, setShowPlaidSuccess] = useState({
    show: false,
    created: 0,
  });
  const [showDeleteSuccess, setShowDeleteSuccess] = useState({
    show: false,
    name: '',
  });
  const { mutate: deleteAccount, isPending: isDeletingAccount, error: deleteAccountError } = useDeleteAccount();
  const containerRef = useRef<HTMLDivElement>(null);

  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<AccountTypeType | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  const onDetails = (account: AccountTypeType) => {
    setSelectedAccount(account);
    setShowDetailsDialog(true);
  };

  const onEdit = (account: AccountTypeType | null) => {
    if (!account) return;
    redirectToEditAccount(account.id);
  };

  const onDelete = (account: AccountTypeType) => {
    setSelectedAccount(account);
    setIsDeleteAccountOpen(true);
  };

  const handleDeleteAccount = () => {
    if (!selectedAccount) return;
    deleteAccount(selectedAccount.id, {
      onSuccess: () => {
        handleClose();
        setShowDeleteSuccess({ show: true, name: getAccountTitle(selectedAccount) || '' });
      },
    });
  };

  const handleClose = () => {
    setShowDetailsDialog(false);
    setIsDeleteAccountOpen(false);
    setSelectedAccount(null);
  };

  const constructPills = useMemo(() => {
    if (!accounts) return [];

    const pills = accountTypeGroups.map((group) => {
      const count = accounts.filter((account) => account.type === group.value).length || 0;
      if (group.value == AccountTypeEnum.OTHER && count == 0) return null;
      return {
        value: group.value,
        label: group.label,
        icon: group.icon,
        count,
      };
    });

    // Add "All" pill at top
    const allPills = {
      value: 'all',
      label: 'All',
      icon: Filter,
      count: accounts.length || 0,
    };

    return [allPills, ...pills.filter((pill) => pill !== null)];
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    if (selectedAccountType === 'all') {
      return accounts || [];
    }
    return accounts?.filter((account) => account.type === selectedAccountType) || [];
  }, [accounts, selectedAccountType]);

  useEffect(() => {
    if (
      sessionStorage.getItem('plaid-success') === 'true' &&
      sessionStorage.getItem('plaid-created') &&
      parseInt(sessionStorage.getItem('plaid-created') || '0') > 0
    ) {
      setShowPlaidSuccess({
        show: true,
        created: parseInt(sessionStorage.getItem('plaid-created') || '0'),
      });
      sessionStorage.removeItem('plaid-success');
      sessionStorage.removeItem('plaid-created');
    }
  }, [sessionStorage.getItem('plaid-success'), sessionStorage.getItem('plaid-created')]);

  useEffect(() => {
    if (showDeleteSuccess.show && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showDeleteSuccess.show, showDeleteSuccess.name]);

  const handleClosePlaidSuccess = () => {
    setShowPlaidSuccess({ show: false, created: 0 });
  };

  const handleCloseDeleteSuccess = () => {
    setShowDeleteSuccess({ show: false, name: '' });
  };

  useEffect(() => {
    setShowBalance(userMetadata?.showBalance ?? true);
  }, [userMetadata?.showBalance]);

  return (
    <div className='space-y-4 mt-2' ref={containerRef}>
      <div className='flex items-center justify-between'>
        <p className='text-2xl font-semibold text-primary tracking-tight'>Account Management Overview</p>
        <div className='flex items-center gap-2'>
          <HideBalanceButton showBalance={showBalance} setShowBalance={setShowBalance} />
          <NewAccountButton onClick={handleNewAccount} />
        </div>
      </div>
      <Pills
        headerLabel='Filter By Account Type :'
        showHeader
        pills={constructPills}
        value={selectedAccountType}
        onValueChange={setSelectedAccountType}
      />
      <div className='p-4 border border-secondary/20 rounded-lg bg-secondary/10 text-sm text-primary'>
        Account Information Complete % shows how many optional fields you've filled in. The more complete your
        information, the greater the visibility and traceability for you and your trusted delegates — and the easier it
        is to manage your affairs and streamline asset transfer when needed.
      </div>
      {isLoading ? (
        <DataLoader message='Loading accounts...' />
      ) : filteredAccounts?.length > 0 ? (
        <>
          {showPlaidSuccess.show && (
            <div className='bg-secondary/90 rounded-lg p-4 flex items-center justify-between gap-2'>
              <div className='flex items-center gap-2'>
                <CircleCheckBig className='size-6 text-white' />
                <p className='text-white'>{showPlaidSuccess.created} accounts linked successfully.</p>
              </div>
              <X className='size-4 text-white cursor-pointer' onClick={handleClosePlaidSuccess} />
            </div>
          )}
          {showDeleteSuccess.show && (
            <div className='bg-secondary/90 border border-green-600/10 rounded-lg p-4 flex items-center justify-between gap-2'>
              <div className='flex items-center gap-2'>
                <CircleCheckBig className='size-6 text-white' />
                <p className='text-white'>{showDeleteSuccess.name} account deleted successfully.</p>
              </div>
              <X className='size-4 text-white cursor-pointer' onClick={handleCloseDeleteSuccess} />
            </div>
          )}
          <div className='grid grid-cols-2 2xl:grid-cols-3 gap-4 mt-6'>
            {filteredAccounts?.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onDetails={onDetails}
                onEdit={onEdit}
                showBalance={showBalance}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyMessage
          message='No accounts found'
          description="You don't have any accounts yet. Add a new account to get started."
          icon={<FolderX className='size-10 text-muted-foreground' />}
        />
      )}
      <CustomAlertDialog
        error={deleteAccountError?.message}
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        onConfirm={handleDeleteAccount}
        isLoading={isDeletingAccount}
        title='Delete Confirmation'
        description='Are you sure you want to delete this account? This action cannot be undone.'
        cancelText='Cancel'
        confirmText='Delete Now'
        headingClassName='text-destructive'
        icon={<Trash2 className='size-8 text-destructive' />}
      />
      {showDetailsDialog && (
        <ViewDetailsDialog
          isOpen={showDetailsDialog}
          onClose={handleClose}
          accountId={selectedAccount?.id || ''}
          onDelete={(account) => onDelete(account)}
          onEdit={(account) => onEdit(account)}
        />
      )}
    </div>
  );
};

export default AccountManagement;
