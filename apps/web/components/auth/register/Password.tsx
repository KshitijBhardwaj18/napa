import CustomTooltip from '@/components/CustomTooltip';
import AlertMessage from '@/components/general/AlertMessage';
import LoadingButton from '@/components/general/LoadingButton';
import { calculatePasswordStrength } from '@/helpers/validation.helpers';
import { RegisterPasswordInput } from '@repo/shared-types/types';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Progress } from '@repo/ui/components/progress';
import { Eye, EyeOff, Info } from 'lucide-react';
import React, { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';

interface PasswordProps {
  form: UseFormReturn<RegisterPasswordInput>;
  onSubmit: (data: RegisterPasswordInput) => void;
  isSubmitting: boolean;
  error?: string | null;
}

const Password = ({ form, onSubmit, isSubmitting, error }: PasswordProps) => {
  const isFormValid = form.formState.isValid;
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordStrength = calculatePasswordStrength(form.watch('password'));

  const passwordTooltipContent =
    'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character';

  const passwordStrengthColors = {
    Weak: 'bg-destructive text-destructive-foreground',
    Medium: 'bg-yellow-500 text-yellow-foreground',
    Strong: 'bg-green-500 text-green-foreground',
  };

  const isPasswordValid = form.watch('password') && !form.formState.errors.password;
  const effectiveLabel = passwordStrength.label;

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <CardTitle>Create Your Password</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <FormField
              control={form.control}
              name='password'
              render={({ field }) => (
                <FormItem>
                  <div className='flex items-center gap-2 justify-between pr-2'>
                    <FormLabel>Password</FormLabel>
                    <CustomTooltip content={passwordTooltipContent} isOpen={!isPasswordValid && !!field.value}>
                      <Info className='h-4 w-4 text-muted-foreground hover:text-foreground transition-colors cursor-pointer' />
                    </CustomTooltip>
                  </div>

                  <FormControl>
                    <div className='relative'>
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder='Enter your password'
                        className='pr-10'
                        {...field}
                      />
                      <button
                        type='button'
                        onClick={() => setShowPassword(!showPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {!showPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                      </button>
                    </div>
                  </FormControl>
                  <Progress
                    value={passwordStrength.score}
                    className='w-full'
                    indicatorClassName={passwordStrengthColors[effectiveLabel]}
                  />
                  <div className='flex flex-col gap-2 justify-between'>
                    <p className='text-sm text-muted-foreground'>Password Strength: {effectiveLabel}</p>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='confirmPassword'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <div className='relative'>
                      <Input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder='Confirm your password'
                        className='pr-10'
                        {...field}
                      />
                      <button
                        type='button'
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {!showConfirmPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <AlertMessage message={error} variant='destructive' />}
            <LoadingButton
              type='submit'
              size='lg'
              className='w-full'
              disabled={!isFormValid || isSubmitting}
              isLoading={isSubmitting}
            >
              Create Password
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
export default Password;
