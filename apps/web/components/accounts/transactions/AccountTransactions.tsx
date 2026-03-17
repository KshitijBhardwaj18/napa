import React, { useMemo, useRef, useState } from 'react';
import HideBalanceButton from '../actions/HideBalanceButton';
import NewAccountButton from '../actions/NewAccountButton';
import SyncTransactionsButton from '../actions/SyncTransactions';
import AddTransactionButton from '../actions/AddTransactionButton';
import { useRedirect } from '@/hooks/useRedirect';
import Filters from './Filters';
import { AccountTransactionFiltersInput } from '@repo/shared-types/types';
import TransactionsTable from './TransactionsTable';
import { useTransactions } from '@/queries/transactions';
import { DataLoader } from '@/components/general/DataLoader';
import EmptyMessage from '@/components/general/EmptyMessage';
import { ListIcon } from 'lucide-react';
import { useSyncTransactions } from '@/queries/transactions';
import PaginationControls from '@/components/common/PaginationControls';
import { useDebounce } from '@/hooks/useDebounce';
import { useGetUserMetadata } from '@/queries/users/metadata';

const AccountTransactions = () => {
  const { redirectToAddAccount } = useRedirect();
  const containerRef = useRef<HTMLDivElement>(null);
  const { data: userMetadata } = useGetUserMetadata();
  const [showBalance, setShowBalance] = useState(userMetadata?.showBalance ?? true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10 });

  const handleNewAccount = () => {
    redirectToAddAccount();
  };

  const infoMessage = `This information is for educational/informational purposes only and does not constitute financial, investment,
      or tax advice. No recommendation to buy, sell, or hold any security or product is made or implied.`;

  const [filters, setFilters] = useState<AccountTransactionFiltersInput>({
    accountTypes: undefined,
    minAmount: undefined,
    maxAmount: undefined,
    fromDate: undefined,
    toDate: undefined,
    categories: undefined,
    searchQuery: undefined,
  });

  const handleFiltersChange = (newFilters: AccountTransactionFiltersInput) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const debouncedSearchQuery = useDebounce(filters.searchQuery);

  const transactionsFilters = useMemo(() => {
    return {
      ...filters,
      ...pagination,
      searchQuery: debouncedSearchQuery,
    };
  }, [filters, pagination, debouncedSearchQuery]);

  const { data: transactionsData, isLoading: isLoadingTransactions } = useTransactions(transactionsFilters);

  const transactions = transactionsData?.data || [];
  const totalCount = transactionsData?.totalCount || 0;
  const pageCount = Math.ceil(totalCount / pagination.limit);
  const { mutate: syncTransactions, isPending: isSyncingTransactions } = useSyncTransactions();

  React.useEffect(() => {
    setShowBalance(userMetadata?.showBalance ?? true);
  }, [userMetadata?.showBalance]);

  const handleSyncTransactions = () => {
    syncTransactions(undefined, {
      onSuccess: () => {
        setPagination((prev) => ({ ...prev, page: 1 }));
      },
    });
  };

  return (
    <div className='space-y-4 mt-2' ref={containerRef}>
      <div className='flex items-center justify-between'>
        <p className='text-2xl font-semibold text-primary tracking-tight'>Account Transactions</p>
        <div className='flex items-center gap-2'>
          {/* <AddTransactionButton onSuccess={() => setPagination((prev) => ({ ...prev, page: 1 }))} />
          <SyncTransactionsButton onClick={handleSyncTransactions} isLoading={isSyncingTransactions} /> */}
          <HideBalanceButton showBalance={showBalance} setShowBalance={setShowBalance} />
          <NewAccountButton onClick={handleNewAccount} />
        </div>
      </div>
      <Filters filters={filters} onFiltersChange={handleFiltersChange} />
      <div className='text-sm text-foreground bg-secondary/5 p-3 rounded-lg border border-secondary/20'>
        {infoMessage}
      </div>
      {isLoadingTransactions ? (
        <DataLoader message='Loading transactions...' />
      ) : !transactions || transactions.length === 0 ? (
        <EmptyMessage
          icon={<ListIcon className='size-10 text-muted-foreground' />}
          message='No transactions found'
          description='No transactions found for the selected filters.'
        />
      ) : (
        <>
          <TransactionsTable showBalance={showBalance} transactions={transactions} />
          <PaginationControls
            currentPage={pagination.page}
            pageCount={pageCount}
            goToPage={(page) => setPagination((prev) => ({ ...prev, page }))}
            limit={pagination.limit}
            setLimit={(limit) => {
              setPagination((prev) => ({ ...prev, limit }));
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            totalCount={totalCount}
          />
        </>
      )}
    </div>
  );
};

export default AccountTransactions;
