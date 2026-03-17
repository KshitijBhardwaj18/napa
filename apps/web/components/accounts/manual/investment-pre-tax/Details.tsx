import {
  AccountTypeEnum,
  ContributionTypeEnum,
  EmployerMatchRateEnum,
  ExployerContributionRateEnum,
  InvestmentPreTaxAccountTypeEnum,
  OwnershipTypeEnum,
  PenaltyExemptionEligibilityEnum,
  VestingStatusEnum,
} from '@repo/shared-types/enums';
import { InvestmentPreTaxAccountInput } from '@repo/shared-types/types';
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
import CustomInput from '@/components/general/CustomInput';
import { DatePicker } from '@/components/common/DatePicker';

interface DetailsProps {
  selectedSubtype: InvestmentPreTaxAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  form: UseFormReturn<InvestmentPreTaxAccountInput>;
  onSubmit: (data: InvestmentPreTaxAccountInput) => void;
  error?: string | null;
  isSubmitting: boolean;
  isEdit: boolean;
}

const vestingStatusLabels: Record<VestingStatusEnum, string> = {
  [VestingStatusEnum.FULLY_VESTED]: 'Fully Vested',
  [VestingStatusEnum.PARTIALLY_VESTED]: 'Partially Vested',
  [VestingStatusEnum.NOT_VESTED]: 'Not Vested',
};

const contributionTypeLabels: Record<ContributionTypeEnum, string> = {
  [ContributionTypeEnum.PRE_TAX]: 'Pre-Tax',
  [ContributionTypeEnum.AFTER_TAX]: 'After-Tax',
  [ContributionTypeEnum.ROLLOVER_EMPLOYER_PLAN]: 'Rollover from Employer Plan',
  [ContributionTypeEnum.ROLLOVER_ANOTHER_IRA]: 'Rollover from Another IRA',
  [ContributionTypeEnum.RECHARACTERIZED]: 'Recharacterized',
};

const employerMatchRateLabels: Record<EmployerMatchRateEnum, string> = {
  [EmployerMatchRateEnum._3_PERCENT]: '3%',
  [EmployerMatchRateEnum._1_TO_2_PERCENT]: '1-2%',
  [EmployerMatchRateEnum._2_PERCENT_NON_ELECTIVE]: '2% Non-Elective',
  [EmployerMatchRateEnum.NO_MATCH]: 'No Match',
  [EmployerMatchRateEnum.UNKNOWN]: 'Unknown',
};

const penaltyExemptionLabels: Record<PenaltyExemptionEligibilityEnum, string> = {
  [PenaltyExemptionEligibilityEnum.PENALTY_EXEMPT]: 'Penalty Exempt',
  [PenaltyExemptionEligibilityEnum.PENALTY_NOT_EXEMPT]: 'Penalty Not Exempt',
  [PenaltyExemptionEligibilityEnum.UNKNOWN]: 'Unknown',
};

const employerContributionRateLabels: Record<ExployerContributionRateEnum, string> = {
  [ExployerContributionRateEnum.NO_CURRENT_CONTRIBUTIONS]: 'No Current Contributions (0%)',
  [ExployerContributionRateEnum.ONE_TO_TEN_PERCENT]: '1–10%',
  [ExployerContributionRateEnum.ELEVEN_TO_TWENTY_PERCENT]: '11–20%',
  [ExployerContributionRateEnum.TWENTY_ONE_TO_TWENTY_FIVE_PERCENT_MAX]: '21–25% (Max)',
  [ExployerContributionRateEnum.VARIES_BY_YEAR]: 'Varies by Year',
  [ExployerContributionRateEnum.UNKNOWN]: 'Unknown',
};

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

  const [showAccountNumber, setShowAccountNumber] = useState(false);
  const is401k = selectedSubtype === InvestmentPreTaxAccountTypeEnum.K_401;
  const is403b = selectedSubtype === InvestmentPreTaxAccountTypeEnum.B_403;
  const isTraditionalIRA = selectedSubtype === InvestmentPreTaxAccountTypeEnum.TRADITIONAL_IRA;
  const isRothIRA = selectedSubtype === InvestmentPreTaxAccountTypeEnum.ROTH_IRA;
  const is457b = selectedSubtype === InvestmentPreTaxAccountTypeEnum.B_457;
  const isSepIRA = selectedSubtype === InvestmentPreTaxAccountTypeEnum.SEP_IRA;
  const isSimpleIRA = selectedSubtype === InvestmentPreTaxAccountTypeEnum.SIMPLE_IRA;

  // Only Roth IRA has more than 5 fields, so use 2-column grid
  const gridClassName = isRothIRA ? 'grid grid-cols-2 gap-y-5 gap-x-3 items-start' : 'flex flex-col gap-5';

  const validOwnershipTypes = Object.values(OwnershipTypeEnum).filter(
    (ownershipType) => ownershipType === OwnershipTypeEnum.CUSTODIAL || ownershipType === OwnershipTypeEnum.INDIVIDUAL,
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
        <Form {...form} key='investment-pre-tax-details-form'>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
            <div className={gridClassName}>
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

              {/* Ownership Type - Common to all */}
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

              {/* Beneficiaries - Common to all */}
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

              {/* 401(k) specific fields */}
              {is401k && (
                <>
                  <FormField
                    control={form.control}
                    name='employerOrPlanSponsor'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Employer/Plan Sponsor <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <Input placeholder='Enter Employer/Plan Sponsor' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='vestingStatus'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Vesting Status</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder='Select Vesting Status' />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(VestingStatusEnum).map((status) => (
                                <SelectItem key={status} value={status}>
                                  {vestingStatusLabels[status]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* 403(b) specific fields */}
              {is403b && (
                <FormField
                  control={form.control}
                  name='employerOrPlanSponsor'
                  render={({ field }) => (
                    <FormItem className='w-full'>
                      <FormLabel>
                        Employer/Plan Sponsor <RequiredStar />
                      </FormLabel>
                      <FormControl>
                        <Input placeholder='Enter Employer/Plan Sponsor' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Traditional IRA specific fields */}
              {isTraditionalIRA && (
                <>
                  <FormField
                    control={form.control}
                    name='lastContributionDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Last Contribution Date</FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Last Contribution Date' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='contributionType'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Contribution Type</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder='Select Contribution Type' />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(ContributionTypeEnum).map((type) => (
                                <SelectItem key={type} value={type}>
                                  {contributionTypeLabels[type]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* Roth IRA specific fields */}
              {isRothIRA && (
                <>
                  <FormField
                    control={form.control}
                    name='annualEmployerMatchRate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Annual Employer Match <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={Percent}
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Annual Employer Match'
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
                    name='employerMatchRate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Employer Match Rate</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder='Select Employer Match Rate' />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(EmployerMatchRateEnum).map((rate) => (
                                <SelectItem key={rate} value={rate}>
                                  {employerMatchRateLabels[rate]}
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
                    name='annualContributionLimit'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Annual Contribution Limit <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            icon={DollarSign}
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Annual Contribution Limit'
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
                    name='currentYearContributons'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Current Year Contributions Expected <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <CustomInput
                            min={0}
                            step='0.01'
                            type='number'
                            placeholder='Enter Current Year Contributions'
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
                    name='expectedRetirementDate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Expected Retirement Date <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Expected Retirement Date' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='vestingSchedule'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Vesting Schedule <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <Input placeholder='Enter Vesting Schedule' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* 457(b) specific fields */}
              {is457b && (
                <>
                  <FormField
                    control={form.control}
                    name='employerOrPlanSponsor'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>
                          Employer/Plan Sponsor <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <Input placeholder='Enter Employer/Plan Sponsor' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='penaltyExemptionEligibility'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Penalty Exemption Eligibility</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder='Select Penalty Exemption Eligibility' />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(PenaltyExemptionEligibilityEnum).map((eligibility) => (
                                <SelectItem key={eligibility} value={eligibility}>
                                  {penaltyExemptionLabels[eligibility]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* SEP IRA specific fields */}
              {isSepIRA && (
                <FormField
                  control={form.control}
                  name='employerContributionRate'
                  render={({ field }) => (
                    <FormItem className='w-full'>
                      <FormLabel>Employer Contribution Rate</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger className='w-full'>
                            <SelectValue placeholder='Select Employer Contribution Rate' />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.values(ExployerContributionRateEnum).map((rate) => (
                              <SelectItem key={rate} value={rate}>
                                {employerContributionRateLabels[rate]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* SIMPLE IRA specific fields */}
              {isSimpleIRA && (
                <>
                  <FormField
                    control={form.control}
                    name='employerMatchRate'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Employer Match Rate</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder='Select Employer Match Rate' />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(EmployerMatchRateEnum).map((rate) => (
                                <SelectItem key={rate} value={rate}>
                                  {employerMatchRateLabels[rate]}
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
                    name='contributionDeadlines'
                    render={({ field }) => (
                      <FormItem className='w-full'>
                        <FormLabel>Contribution Deadlines</FormLabel>
                        <FormControl>
                          <DatePicker {...field} placeholder='Select Contribution Deadlines' />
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
