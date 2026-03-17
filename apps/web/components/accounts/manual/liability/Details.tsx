import { AccountTypeEnum, LiabilityAccountTypeEnum, OwnershipTypeEnum } from '@repo/shared-types/enums';
import { LiabilityAccountInput } from '@repo/shared-types/types';
import React, { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { ChevronRight, DollarSign, EyeIcon, EyeOffIcon, Percent } from 'lucide-react';
import { accountTypeGroups } from '@/constants/mapping';
import { Separator } from '@repo/ui/components/separator';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import RequiredStar from '@/components/general/RequiredStar';
import { Input } from '@repo/ui/components/input';
import { Button } from '@repo/ui/components/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import AlertMessage from '@/components/general/AlertMessage';
import LoadingButton from '@/components/general/LoadingButton';
import { Textarea } from '@repo/ui/components/textarea';
import CustomInput from '@/components/general/CustomInput';
import { DatePicker } from '@/components/common/DatePicker';

interface DetailsProps {
  selectedSubtype: LiabilityAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<LiabilityAccountInput>;
  onSubmit: (data: LiabilityAccountInput) => void;
  error?: string | null;
  isSubmitting: boolean;
  isEdit: boolean;
  isPlaidAccount: boolean;
}

const Details = ({
  selectedSubtype,
  selectedType,
  setStep,
  form,
  onSubmit,
  error,
  isSubmitting,
  isEdit,
  isPlaidAccount,
}: DetailsProps) => {
  const typeLabel = accountTypeGroups.find((group) => group.value === selectedType)?.label;
  const subtypeLabel = accountTypeGroups
    .find((group) => group.value === selectedType)
    ?.types.find((type) => type.value === selectedSubtype)?.label;

  const onBack = () => {
    setStep((prev) => prev - 1);
  };

  const [showAccountNumber, setShowAccountNumber] = useState(false);
  const isCreditCard = selectedSubtype === LiabilityAccountTypeEnum.CREDIT_CARD;
  const isMortgage = selectedSubtype === LiabilityAccountTypeEnum.MORTGAGE;
  const isLoan = selectedSubtype === LiabilityAccountTypeEnum.LOAN;

  const validOwnershipTypes = Object.values(OwnershipTypeEnum).filter(
    (ownershipType) =>
      ownershipType !== OwnershipTypeEnum.CUSTODIAL &&
      ownershipType !== OwnershipTypeEnum.BUSINESS &&
      ownershipType !== OwnershipTypeEnum.TRUST,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEdit ? 'Edit Details' : 'Enter Details'}</CardTitle>
        <CardDescription className='flex items-center gap-1'>
          {typeLabel} <ChevronRight className='size-4' /> {subtypeLabel}
        </CardDescription>
        <Separator />
      </CardHeader>
      <CardContent>
        <Form {...form} key='liability-details-form'>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
            <div className='grid grid-cols-2 gap-y-5 gap-x-3 items-start'>
              <FormField
                control={form.control}
                name='accountNumber'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Account Number</FormLabel>
                    <FormControl>
                      <div className='relative'>
                        <Input
                          type='text'
                          placeholder='Enter Account Number'
                          autoComplete='off'
                          className={!showAccountNumber ? 'mask-input' : ''}
                          {...field}
                        />
                        <button
                          type='button'
                          onClick={() => setShowAccountNumber(!showAccountNumber)}
                          className='absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                        >
                          {showAccountNumber ? <EyeIcon className='size-4' /> : <EyeOffIcon className='size-4' />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='ownershipType'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>
                      Ownership Type <RequiredStar />
                    </FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select Ownership Type' />
                        </SelectTrigger>
                        <SelectContent>
                          {validOwnershipTypes.map((ownershipType) => (
                            <SelectItem key={ownershipType} value={ownershipType}>
                              {ownershipType}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Credit Card Fields */}
              {isCreditCard && (
                <>
                  <FormField
                    control={form.control}
                    name='creditLimit'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Credit Limit <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Credit Limit'
                            icon={DollarSign}
                            iconPosition='left'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='expirationDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Expiration Date <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Expiration Date' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='purchaseAPR'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Purchase APR</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={Percent}
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Purchase APR'
                            iconPosition='right'
                            {...field}
                            disabled={isPlaidAccount}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='cashAdvanceAPR'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Cash Advance APR</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={Percent}
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Cash Advance APR'
                            iconPosition='right'
                            {...field}
                            disabled={isPlaidAccount}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='cashAdvanceLimit'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Cash Advance Limit</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Cash Advance Limit'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='nextPaymentDueDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Next Payment Due Date <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Next Payment Due Date' disabled={isPlaidAccount} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='annualFee'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Annual Fee</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Annual Fee'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='lateFee'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Late Fee</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Late Fee'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* Mortgage Fields */}
              {(isMortgage || isLoan) && (
                <>
                  <FormField
                    control={form.control}
                    name='originalLoanAmount'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Original Loan Amount <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Original Loan Amount'
                            {...field}
                            disabled={isPlaidAccount}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='annualInterestRate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Annual Interest Rate <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={Percent}
                            iconPosition='right'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Interest Rate'
                            {...field}
                            disabled={isPlaidAccount}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='monthlyPayment'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Monthly Payment <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Monthly Payment'
                            {...field}
                            disabled={isPlaidAccount}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='nextPaymentDueDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Next Payment Due Date <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Next Payment Due Date' disabled={isPlaidAccount} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='termInYears'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Term (Years) {isLoan ? <RequiredStar /> : ''}</FormLabel>
                        <FormControl>
                          <Input min={0} type='number' placeholder='Enter Term' {...field} disabled={isPlaidAccount} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {isMortgage && (
                <>
                  <FormField
                    control={form.control}
                    name='propertyValue'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Property Value</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Property Value'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='escrowBalance'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Escrow Balance</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Escrow Balance'
                            {...field}
                            disabled={isPlaidAccount}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='propertyAddress'
                    render={({ field }) => (
                      <FormItem className='w-full col-span-2'>
                        <FormLabel>
                          Property Address <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            className='resize-none'
                            placeholder='Enter Property Address'
                            {...field}
                            disabled={isPlaidAccount}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>
            {error && <AlertMessage message={error} variant='destructive' />}
            <div className='flex items-center justify-between gap-2 w-full mt-8'>
              <Button className='min-w-52' size={'lg'} type='button' variant='outline' onClick={onBack}>
                Back
              </Button>
              <LoadingButton className='min-w-52' size={'lg'} type='submit' isLoading={isSubmitting}>
                {isEdit ? 'Update Account' : 'Add Account'}
              </LoadingButton>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default Details;
