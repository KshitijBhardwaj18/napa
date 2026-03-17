import { AccountTypeEnum, InvestmentPreTaxAccountTypeEnum, RMDStatusEnum } from '@repo/shared-types/enums';
import { BasicInvestmentPreTaxAccountInput } from '@repo/shared-types/types';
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
import { useRedirect } from '@/hooks/useRedirect';
import CustomInput from '@/components/general/CustomInput';
import { renderPlaidWarning } from '../AccountInfoForm';
import { Combobox } from '@repo/ui/components/combobox';
import { institutions } from '@/constants/institutions';

interface BasicInfoProps {
  selectedSubtype: InvestmentPreTaxAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<BasicInvestmentPreTaxAccountInput>;
  isEdit?: boolean;
  isPlaidAccount?: boolean;
}

const rmdStatusLabels: Record<RMDStatusEnum, string> = {
  [RMDStatusEnum.NOT_REQUIRED]: 'Not Required',
  [RMDStatusEnum.REQUIRED_NOT_TAKEN]: 'Required - Not Taken',
  [RMDStatusEnum.REQUIRED_COMPLETED]: 'Required - Completed',
};

const BasicInfo = ({
  selectedSubtype,
  selectedType,
  setStep,
  form,
  isEdit = false,
  isPlaidAccount = false,
}: BasicInfoProps) => {
  const { goBack } = useRedirect();
  const typeLabel = accountTypeGroups.find((group) => group.value === selectedType)?.label;
  const subtypeLabel = accountTypeGroups
    .find((group) => group.value === selectedType)
    ?.types.find((type) => type.value === selectedSubtype)?.label;

  const onSubmit = () => {
    setStep((prev) => prev + 1);
  };

  const onBack = () => {
    if (isEdit) {
      goBack();
    } else {
      setStep((prev) => prev - 1);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEdit ? 'Edit Basic Information' : 'Enter Basic Information'}</CardTitle>
        <CardDescription className='flex items-center gap-1'>
          {typeLabel} <ChevronRight className='size-4' /> {subtypeLabel}
        </CardDescription>
        <Separator />
      </CardHeader>
      <CardContent>
        <Form {...form} key='investment-pre-tax-basic-info-form'>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
            <FormField
              control={form.control}
              name='accountName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Account Name <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input
                      autoComplete='new-password'
                      disabled={isPlaidAccount}
                      placeholder='Enter Account Name'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='institutionName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Institution Name <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Combobox
                      options={institutions.investment.map((institution) => ({
                        value: institution,
                        label: institution,
                      }))}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder='Select Institution Name'
                      allowManualInput={true}
                      emptyText='No institutions found.'
                      disabled={isPlaidAccount}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='currentBalance'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Current Balance <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <CustomInput
                      min={0}
                      step='0.01'
                      type='number'
                      placeholder='Enter Current Balance'
                      icon={DollarSign}
                      iconPosition='left'
                      disabled={isPlaidAccount}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='rmdStatus'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RMD Status</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder='Select RMD Status' />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(RMDStatusEnum).map((status) => (
                          <SelectItem key={status} value={status}>
                            {rmdStatusLabels[status]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {renderPlaidWarning(isPlaidAccount)}
            <div className='flex items-center justify-between gap-2 w-full mt-8'>
              <Button className='min-w-52' size={'lg'} type='button' variant='outline' onClick={onBack}>
                Back
              </Button>
              <Button className='min-w-52' size={'lg'} type='submit'>
                Save & Continue
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default BasicInfo;
