import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import { Textarea } from '@repo/ui/components/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateTransactionSchema } from '@repo/shared-types/schemas';
import { CreateTransactionInput } from '@repo/shared-types/types';
import { useGetAccounts } from '@/queries/accounts/accounts';
import { useCreateTransaction } from '@/queries/transactions';
import { format } from 'date-fns';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import RequiredStar from '@/components/general/RequiredStar';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '@/components/general/AlertMessage';
import { DatePicker } from '@/components/common/DatePicker';

interface AddTransactionDialogProps {
  open: boolean;
  handleClose: () => void;
  onSuccess?: () => void;
}

const AddTransactionDialog: React.FC<AddTransactionDialogProps> = ({ open, handleClose, onSuccess }) => {
  const { data: accounts, isLoading: isLoadingAccounts } = useGetAccounts();
  const {
    mutate: createTransaction,
    isPending: isCreatingTransaction,
    error: createTransactionError,
    reset: resetCreateTransactionError,
  } = useCreateTransaction();

  const form = useForm<CreateTransactionInput>({
    resolver: zodResolver(CreateTransactionSchema),
    defaultValues: {
      accountId: '',
      amount: 0,
      date: format(new Date(), 'yyyy-MM-dd'),
      time: format(new Date(), 'HH:mm'), // Default to current time
      merchantName: '',
      description: '',
      state: '',
      paymentChannel: '',
      category: '',
    },
  });

  const onSubmit = (data: CreateTransactionInput) => {
    createTransaction(data, {
      onSuccess: () => {
        handleClose();
        form.reset();
        onSuccess?.(); // Reset page to 1 in parent component
      },
    });
  };

  const handleDialogClose = () => {
    handleClose();
    form.reset();
  };

  useResetErrorOnChange(form, resetCreateTransactionError);
  const error = createTransactionError?.message;

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className='max-w-2xl no-scrollbar overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Add New Transaction</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            {/* Account Selection */}
            <FormField
              control={form.control}
              name='accountId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Account <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder='Select an account' />
                      </SelectTrigger>
                      <SelectContent>
                        {isLoadingAccounts ? (
                          <SelectItem value='' disabled>
                            Loading accounts...
                          </SelectItem>
                        ) : (
                          accounts?.map((account) => (
                            <SelectItem key={account.id} value={account.id}>
                              {account.plaidAccount?.accountName ||
                                account.bankAccount?.accountName ||
                                `${account.type} Account`}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name='amount'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Amount <RequiredStar />
                  </FormLabel>
                  <FormDescription>Positive amount for debits, negative amount for credits</FormDescription>
                  <FormControl>
                    <Input type='number' placeholder='0.00' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date */}
            <FormField
              control={form.control}
              name='date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Transaction Date <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <DatePicker {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Time */}
            <FormField
              control={form.control}
              name='time'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transaction Time</FormLabel>
                  <FormControl>
                    <Input type='time' {...field} placeholder='HH:mm (24-hour format)' />
                  </FormControl>
                  <FormDescription>
                    Optional: Specify the exact time of the transaction (24-hour format)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Merchant Name */}
            <FormField
              control={form.control}
              name='merchantName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Merchant Name <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., Starbucks Coffee' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder='Transaction description' rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* State */}
            <FormField
              control={form.control}
              name='state'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    State <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., CA, NY, TX' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Payment Channel */}
            <FormField
              control={form.control}
              name='paymentChannel'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Payment Channel <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., Online, In-store, Mobile, ATM' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category */}
            <FormField
              control={form.control}
              name='category'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., Food and Drink, Shopping' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && <AlertMessage message={error} variant='destructive' />}

            <div className='flex justify-end gap-3 pt-4'>
              <Button type='button' variant='outline' onClick={handleDialogClose}>
                Cancel
              </Button>
              <LoadingButton type='submit' isLoading={isCreatingTransaction}>
                Create Transaction
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddTransactionDialog;
