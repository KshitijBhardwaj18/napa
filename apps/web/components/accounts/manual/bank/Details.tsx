import { AccountTypeEnum, BankAccountTypeEnum, OwnershipTypeEnum } from '@repo/shared-types/enums';
import { BankAccountInput } from '@repo/shared-types/types';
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
import { Checkbox } from '@repo/ui/components/checkbox';
import AlertMessage from '@/components/general/AlertMessage';
import LoadingButton from '@/components/general/LoadingButton';
import CustomInput from '@/components/general/CustomInput';
import { DatePicker } from '@/components/common/DatePicker';

interface DetailsProps {
  selectedSubtype: BankAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<BankAccountInput>;
  onSubmit: (data: BankAccountInput) => void;
  error?: string | null;
  isSubmitting: boolean;
  isEdit: boolean;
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
}: DetailsProps) => {
  const typeLabel = accountTypeGroups.find((group) => group.value === selectedType)?.label;
  const subtypeLabel = accountTypeGroups
    .find((group) => group.value === selectedType)
    ?.types.find((type) => type.value === selectedSubtype)?.label;

  const onBack = () => {
    setStep((prev) => prev - 1);
  };

  const showJointAccountHolderName = form.watch('ownershipType') === OwnershipTypeEnum.JOINT;
  const [showAccountNumber, setShowAccountNumber] = useState(false);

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
        <Form {...form} key='bank-details-form'>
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
                name='institutionRoutingNumber'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Institution Routing Number</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter Institution Routing Number' {...field} maxLength={9} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='accountHolderName'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>
                      Account Holder <RequiredStar />
                    </FormLabel>
                    <FormControl>
                      <Input placeholder='Enter Account Holder' {...field} />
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
                          {Object.values(OwnershipTypeEnum).map((ownershipType) => (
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
              {showJointAccountHolderName && (
                <FormField
                  control={form.control}
                  name='jointAccountHolderName'
                  render={({ field }) => (
                    <FormItem className='w-full'>
                      <FormLabel>
                        Joint Account Holder <RequiredStar />
                      </FormLabel>
                      <FormControl>
                        <Input placeholder='Enter Joint Account Holder' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name='beneficiaries'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Beneficiaries (Separated by commas)</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter Beneficiaries' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='interestRate'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Interest Rate</FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={Percent}
                        min={0}
                        step='0.01'
                        placeholder='Enter Interest Rate'
                        type='number'
                        iconPosition='right'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='monthlyFee'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Monthly Fee</FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={DollarSign}
                        min={0}
                        step='0.01'
                        placeholder='Enter Monthly Fee'
                        type='number'
                        iconPosition='left'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {selectedSubtype === BankAccountTypeEnum.CD && (
                <>
                  <FormField
                    control={form.control}
                    name='maturityDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Maturity Date <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Maturity Date' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='termInMonths'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Term in Months</FormLabel>
                        <FormControl>
                          <Input min={0} placeholder='Enter Term in Months' {...field} type='number' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='autoRenewal'
                    render={({ field }) => (
                      <FormItem className='w-full flex items-center gap-2 h-full'>
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel>Automatic Renew</FormLabel>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              {selectedSubtype !== BankAccountTypeEnum.CD && (
                <>
                  <FormField
                    control={form.control}
                    name='minimumBalance'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Minimum Balance</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            min={0}
                            step='0.01'
                            placeholder='Enter Minimum Balance'
                            type='number'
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
                    name='lowBalanceFee'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Low Balance Fee</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            min={0}
                            step='0.01'
                            placeholder='Enter Low Balance Fee'
                            type='number'
                            iconPosition='left'
                            {...field}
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
