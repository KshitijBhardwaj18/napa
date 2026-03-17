import React, { useState } from 'react';
import { format } from 'date-fns';
import { EnumBadge } from '@/components/general/CustomBadge';
import { enumToText } from '@/utils';
import { TransactionType } from '@repo/shared-types/types';
import { getAccountTitle } from '@/helpers/account.helpers';
import { CustomTable } from '@/components/common/CustomTable';
import { ColumnDef } from '@tanstack/react-table';
import { getHighestRiskSummary, getRiskPriority } from '@/helpers/alerts.helper';
import ViewTransactionDetails from './ViewTransactionDetails';
import { renderAmount } from '@/helpers/transaction.helper';
import { RiskLevelEnum } from '@repo/shared-types/enums';
interface TransactionsTableProps {
  showBalance: boolean;
  transactions: TransactionType[];
}

const TransactionsTable = ({ showBalance, transactions }: TransactionsTableProps) => {
  const [openTransactionDetails, setOpenTransactionDetails] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionType | null>(null);

  const getInstitutionNameAndAccountType = (transaction: TransactionType) => {
    return `${transaction.account.plaidAccount?.institutionName || 'N/A'} - ${enumToText(transaction.account.type, false)} Account`;
  };

  const getDescription = (transaction: TransactionType) => {
    const suffix = transaction.description || transaction.merchantName;

    return suffix ? `${getAccountTitle(transaction.account)} - ${suffix}` : getAccountTitle(transaction.account);
  };

  const columns: ColumnDef<TransactionType>[] = [
    {
      header: 'Date',
      accessorKey: 'date',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        return new Date(rowA.original.date).getTime() - new Date(rowB.original.date).getTime();
      },
      cell: ({ row }) => {
        return <p>{format(new Date(row.original.date), 'MMM d, yyyy')}</p>;
      },
    },
    {
      header: 'Institution',
      accessorKey: 'account.plaidAccount.institutionName',
      enableSorting: false,
      cell: ({ row }) => {
        return <p>{getInstitutionNameAndAccountType(row.original)}</p>;
      },
    },
    {
      header: 'Description',
      accessorKey: 'description',
      enableSorting: false,
      cell: ({ row }) => {
        return <p className='truncate max-w-[250px]'>{getDescription(row.original)}</p>;
      },
    },
    {
      header: 'Transaction Type',
      accessorKey: 'paymentChannel',
      enableSorting: false,
      cell: ({ row }) => {
        return <p>{enumToText(row.original.paymentChannel) || 'N/A'}</p>;
      },
    },
    {
      header: 'Category',
      accessorKey: 'category',
      enableSorting: false,
      cell: ({ row }) => {
        return <p>{enumToText(row.original.category) || 'N/A'}</p>;
      },
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      enableSorting: true,
      sortingFn: (rowA, rowB) => Math.abs(rowA.original.amount) - Math.abs(rowB.original.amount),
      cell: ({ row }) => {
        return renderAmount({ amount: row.original.amount, showAmount: showBalance });
      },
    },
    {
      header: 'Risk Level',
      accessorKey: 'alerts',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const riskSummaryA = getHighestRiskSummary(rowA.original.alerts);
        const riskSummaryB = getHighestRiskSummary(rowB.original.alerts);
        const riskA = riskSummaryA.riskLevel;
        const riskB = riskSummaryB.riskLevel;
        const riskPriorityA = getRiskPriority(riskA);
        const riskPriorityB = getRiskPriority(riskB);

        return riskPriorityA - riskPriorityB;
      },
      cell: ({ row }) => {
        const riskSummary = getHighestRiskSummary(row.original.alerts);
        return (
          <div className='flex justify-center'>
            {riskSummary.riskLevel === RiskLevelEnum.NONE ? (
              <span>-</span>
            ) : (
              <EnumBadge value={riskSummary.riskLevel} iconPosition='right' />
            )}
          </div>
        );
      },
    },
  ];
  return (
    <>
      <CustomTable
        data={transactions}
        columns={columns}
        onRowClick={(transaction) => {
          setOpenTransactionDetails(true);
          setSelectedTransaction(transaction);
        }}
        className='bg-white rounded-lg'
        cellClassName='text-primary py-4'
        enableSorting
      />
      {openTransactionDetails && selectedTransaction && (
        <ViewTransactionDetails
          transaction={selectedTransaction}
          open={openTransactionDetails}
          onClose={() => setOpenTransactionDetails(false)}
        />
      )}
    </>
  );
};

export default TransactionsTable;
