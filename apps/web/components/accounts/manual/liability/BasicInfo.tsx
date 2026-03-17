import { AccountTypeEnum, LiabilityAccountTypeEnum } from '@repo/shared-types/enums';
import { BasicLiabilityAccountInput } from '@repo/shared-types/types';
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
import { useRedirect } from '@/hooks/useRedirect';
import CustomInput from '@/components/general/CustomInput';
import { renderPlaidWarning } from '../AccountInfoForm';
import { Combobox } from '@repo/ui/components/combobox';
import { institutions } from '@/constants/institutions';

interface BasicInfoProps {
  selectedSubtype: LiabilityAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<BasicLiabilityAccountInput>;
  isEdit?: boolean;
  isPlaidAccount?: boolean;
}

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

  const isMortgage = selectedSubtype === LiabilityAccountTypeEnum.MORTGAGE;
  const isLoan = selectedSubtype === LiabilityAccountTypeEnum.LOAN;
  const mortgageInstitutions = institutions.mortgage.map((institution) => ({ value: institution, label: institution }));
  const creditCardInstitutions = institutions.credit_card.map((institution) => ({
    value: institution,
    label: institution,
  }));
  const loanInstitutions = institutions.loan.map((institution) => ({ value: institution, label: institution }));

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
        <Form {...form} key='liability-basic-info-form'>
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
                      options={isMortgage ? mortgageInstitutions : isLoan ? loanInstitutions : creditCardInstitutions}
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
                    {isMortgage || isLoan ? 'Current Principal Balance' : 'Current Balance'} <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <CustomInput
                      disabled={isPlaidAccount}
                      icon={DollarSign}
                      iconPosition='left'
                      min={0}
                      step='0.01'
                      type='number'
                      placeholder={isMortgage || isLoan ? 'Enter Current Principal Balance' : 'Enter Current Balance'}
                      {...field}
                    />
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
