import { useTransactionAlertsByTransactionId } from '@/queries/alerts';
import { getAccountSubtype, getAccountTitle, getAccountType, getInstitutionName } from '@/helpers/account.helpers';
import { TransactionType } from '@repo/shared-types/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import AlertItem from '@/components/dashboard/alerts/AlertItem';
import { Card, CardContent, CardTitle } from '@repo/ui/components/card';
import { EnumBadge } from '@/components/general/CustomBadge';
import { renderAmount } from '@/helpers/transaction.helper';
import { format } from 'date-fns';
import { enumToText } from '@/utils';

interface ViewTransactionDetailsProps {
  transaction: TransactionType;
  open: boolean;
  onClose: () => void;
}

const ViewTransactionDetails = ({ transaction, open, onClose }: ViewTransactionDetailsProps) => {
  const { data: transactionAlerts = [] } = useTransactionAlertsByTransactionId(transaction.id);
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className='max-w-6xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>Transaction Details</DialogTitle>
        </DialogHeader>

        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <TransactionInformationSection transaction={transaction} />
            <AccountInformationSection transaction={transaction} />
          </div>
          {transactionAlerts && transactionAlerts.length > 0 && (
            <div className='space-y-2'>
              <p className='text-xl font-semibold text-foreground tracking-tight'>Alerts</p>
              <div className='space-y-3'>
                {transactionAlerts.map((alert) => (
                  <AlertItem key={alert.id} alert={alert} showButtons={false} />
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const TransactionInformationSection = ({ transaction }: { transaction: TransactionType }) => {
  const amount = transaction.amount;
  const date = transaction.date ? format(transaction.date, 'MMM d, yyyy') : 'N/A';
  const category = enumToText(transaction.category) || 'N/A';
  const paymentChannel = enumToText(transaction.paymentChannel) || 'N/A';
  const description = transaction.description || 'N/A';
  const merchantName = transaction.merchantName || 'N/A';

  return (
    <Card>
      <CardContent className='space-y-4'>
        <CardTitle className='text-lg text-foreground'>Transaction Information</CardTitle>
        <div className='space-y-3'>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Amount</p>
            {renderAmount({ amount, showAmount: true, className: 'text-lg' })}
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Date</p>
            <p className='font-medium text-foreground'>{date}</p>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Category</p>
            <p className='font-medium text-foreground'>{category}</p>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Merchant Name</p>
            <p className='font-medium text-foreground'>{merchantName}</p>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Description</p>
            <p className='font-medium text-foreground'>{description}</p>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Payment Channel</p>
            <p className='font-medium text-foreground'>{paymentChannel}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const AccountInformationSection = ({ transaction }: { transaction: TransactionType }) => {
  const type = getAccountType(transaction.account);
  const subtype = getAccountSubtype(transaction.account);
  const institutionName = getInstitutionName(transaction.account);
  const accountName = getAccountTitle(transaction.account);
  return (
    <Card>
      <CardContent className='space-y-4'>
        <CardTitle className='text-lg text-foreground'>Account Information</CardTitle>
        <div className='space-y-3'>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Account Name</p>
            <p className='font-medium text-foreground'>{accountName}</p>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Type</p>
            <EnumBadge value={type || ''} />
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Subtype</p>
            <p className='font-medium text-foreground'>{subtype}</p>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium text-muted-foreground'>Institution Name</p>
            <p className='font-medium text-foreground'>{institutionName}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ViewTransactionDetails;
