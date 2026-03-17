import { AccountTypeEnum, OwnershipTypeEnum, RealEstateAccountTypeEnum } from '@repo/shared-types/enums';
import { RealEstateAccountInput } from '@repo/shared-types/types';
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
import { Textarea } from '@repo/ui/components/textarea';
import { useRedirect } from '@/hooks/useRedirect';
import CustomInput from '@/components/general/CustomInput';
import { DatePicker } from '@/components/common/DatePicker';

interface DetailsProps {
  selectedSubtype: RealEstateAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<RealEstateAccountInput>;
  onSubmit: (data: RealEstateAccountInput) => void;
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
  const { goBack } = useRedirect();
  const typeLabel = accountTypeGroups.find((group) => group.value === selectedType)?.label;
  const subtypeLabel = accountTypeGroups
    .find((group) => group.value === selectedType)
    ?.types.find((type) => type.value === selectedSubtype)?.label;

  const onBack = () => {
    if (isEdit) {
      goBack();
    } else {
      setStep((prev) => prev - 1);
    }
  };

  const isRentalProperty = selectedSubtype === RealEstateAccountTypeEnum.RENTAL_PROPERTY;

  const validOwnershipTypes = Object.values(OwnershipTypeEnum).filter(
    (ownershipType) => ownershipType !== OwnershipTypeEnum.CUSTODIAL,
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
        <Form {...form} key='real-estate-details-form'>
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
                name='purchasePrice'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>
                      Purchase Price <RequiredStar />
                    </FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={DollarSign}
                        iconPosition='left'
                        min={1}
                        step='0.01'
                        type='number'
                        placeholder='Enter Purchase Price'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='currentValue'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Current Value</FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={DollarSign}
                        iconPosition='left'
                        min={1}
                        step='0.01'
                        type='number'
                        placeholder='Enter Current Value'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='annualPropertyTaxes'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Annual Property Taxes</FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={DollarSign}
                        iconPosition='left'
                        min={1}
                        step='0.01'
                        type='number'
                        placeholder='Enter Annual Property Taxes'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='annualHOAFees'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Annual HOA Fees</FormLabel>
                    <FormControl>
                      <CustomInput
                        icon={DollarSign}
                        iconPosition='left'
                        min={0}
                        step='0.01'
                        type='number'
                        placeholder='Enter Annual HOA Fees'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='purchaseDate'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>
                      Purchase Date <RequiredStar />
                    </FormLabel>
                    <FormControl>
                      <DatePicker {...field} placeholder='Select Purchase Date' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='lastAppraisalDate'
                render={({ field }) => (
                  <FormItem className='w-full'>
                    <FormLabel>Last Appraisal Date</FormLabel>
                    <FormControl>
                      <DatePicker {...field} placeholder='Select Last Appraisal Date' />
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
                      <Textarea className='resize-none' placeholder='Enter Property Address' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Rental Property - Lease Information */}
            {isRentalProperty && (
              <>
                <Separator />
                <h3 className='text-lg font-semibold'>Lease Information</h3>
                <div className='grid grid-cols-2 gap-y-5 gap-x-3 items-start'>
                  <FormField
                    control={form.control}
                    name='tenantName'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Tenant Name</FormLabel>
                        <FormControl>
                          <Input placeholder='Enter Tenant Name' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='monthlyRent'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Monthly Rent <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Monthly Rent'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='leaseStartDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Lease Start Date <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Lease Start Date' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='leaseEndDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Lease End Date <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Lease End Date' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='annualManagementFee'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Annual Management Fees</FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            iconPosition='left'
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Annual Management Fees'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}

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
