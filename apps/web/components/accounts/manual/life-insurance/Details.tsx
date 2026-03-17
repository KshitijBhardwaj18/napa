import { AccountTypeEnum, LifeInsuranceAccountTypeEnum, OwnershipTypeEnum } from '@repo/shared-types/enums';
import { LifeInsuranceAccountInput } from '@repo/shared-types/types';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { ChevronRight, DollarSign } from 'lucide-react';
import { accountTypeGroups } from '@/constants/mapping';
import { Separator } from '@repo/ui/components/separator';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import RequiredStar from '@/components/general/RequiredStar';
import { Input } from '@repo/ui/components/input';
import { Button } from '@repo/ui/components/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import AlertMessage from '@/components/general/AlertMessage';
import LoadingButton from '@/components/general/LoadingButton';
import CustomInput from '@/components/general/CustomInput';
import { DatePicker } from '@/components/common/DatePicker';

interface DetailsProps {
  selectedSubtype: LifeInsuranceAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<LifeInsuranceAccountInput>;
  onSubmit: (data: LifeInsuranceAccountInput) => void;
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

  const isTermLife = selectedSubtype === LifeInsuranceAccountTypeEnum.TERM_LIFE;

  const validOwnershipTypes = Object.values(OwnershipTypeEnum).filter(
    (ownershipType) =>
      ownershipType !== OwnershipTypeEnum.CUSTODIAL &&
      ownershipType !== OwnershipTypeEnum.JOINT &&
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
        <Form {...form} key='life-insurance-details-form'>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
            <div className='grid grid-cols-2 gap-y-5 gap-x-3 items-start'>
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
                name='coverageAmount'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>
                      Coverage Amount <RequiredStar />
                    </FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={DollarSign}
                        iconPosition='left'
                        min={1}
                        step='0.01'
                        type='number'
                        placeholder='Enter Coverage Amount'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!isTermLife && (
                <FormField
                  control={form.control}
                  name='cashValue'
                  render={({ field }) => (
                    <FormItem className='w-full'>
                      <FormLabel>
                        Cash Value <RequiredStar />
                      </FormLabel>
                      <FormControl>
                        <CustomInput
                          icon={DollarSign}
                          iconPosition='left'
                          min={0}
                          step='0.01'
                          type='number'
                          placeholder='Enter Cash Value'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name='monthlyPremium'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>
                      Monthly Premium <RequiredStar />
                    </FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={DollarSign}
                        iconPosition='left'
                        min={0}
                        step='0.01'
                        type='number'
                        placeholder='Enter Monthly Premium'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='policyStartDate'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>
                      Policy Start Date <RequiredStar />
                    </FormLabel>
                    <FormControl>
                      <DatePicker {...field} placeholder='Select Policy Start Date' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {isTermLife && (
                <FormField
                  control={form.control}
                  name='policyEndDate'
                  render={({ field }) => (
                    <FormItem className='w-full'>
                      <FormLabel>
                        Policy End Date <RequiredStar />
                      </FormLabel>
                      <FormControl>
                        <DatePicker {...field} placeholder='Select Policy End Date' />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name='lastPremiumPaymentDate'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Last Premium Payment Date</FormLabel>
                    <FormControl>
                      <DatePicker {...field} placeholder='Select Last Premium Payment Date' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
