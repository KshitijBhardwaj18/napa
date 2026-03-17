import { AccountTypeEnum, LifeInsuranceAccountTypeEnum } from '@repo/shared-types/enums';
import { BasicLifeInsuranceAccountInput } from '@repo/shared-types/types';
import React, { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { ChevronRight, EyeIcon, EyeOffIcon } from 'lucide-react';
import { accountTypeGroups } from '@/constants/mapping';
import { Separator } from '@repo/ui/components/separator';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import RequiredStar from '@/components/general/RequiredStar';
import { Input } from '@repo/ui/components/input';
import { Button } from '@repo/ui/components/button';
import { useRedirect } from '@/hooks/useRedirect';
import { renderPlaidWarning } from '../AccountInfoForm';
import { Combobox } from '@repo/ui/components/combobox';
import { institutions } from '@/constants/institutions';

interface BasicInfoProps {
  selectedSubtype: LifeInsuranceAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<BasicLifeInsuranceAccountInput>;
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

  const [showPolicyNumber, setShowPolicyNumber] = useState(false);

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
        <Form {...form} key='life-insurance-basic-info-form'>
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
                      options={institutions.insurance.map((institution) => ({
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
              name='policyNumber'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Policy Number <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <div className='relative'>
                      <Input
                        type='text'
                        autoComplete='off'
                        className={!showPolicyNumber ? 'mask-input' : ''}
                        placeholder='Enter Policy Number'
                        {...field}
                      />
                      <button
                        type='button'
                        onClick={() => setShowPolicyNumber(!showPolicyNumber)}
                        className='absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                      >
                        {showPolicyNumber ? <EyeIcon className='size-4' /> : <EyeOffIcon className='size-4' />}
                      </button>
                    </div>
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
