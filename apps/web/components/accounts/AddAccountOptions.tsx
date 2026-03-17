'use client';

import { Link as LinkIcon, Check, CircleCheckBig, ArrowRight, Info } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';
import { Badge } from '@repo/ui/components/badge';
import CustomTooltip from '../CustomTooltip';
import { useRedirect } from '@/hooks/useRedirect';

export function AddAccountOptions() {
  const { redirectToAddAccount } = useRedirect();

  const handlePlaidClick = () => {
    redirectToAddAccount('plaid');
  };

  const handleManualClick = () => {
    redirectToAddAccount('manual');
  };

  return (
    <div className='flex justify-center overflow-visible pt-8 pb-6'>
      <div className='grid grid-cols-2 gap-8 items-stretch'>
        <Card className='relative flex flex-col border-secondary max-w-sm bg-linear-to-br from-white via-secondary/5 to-secondary/40'>
          <div className='absolute -top-3 right-4 z-20'>
            <Badge className='rounded-full border-none bg-secondary text-lg px-3 py-1 font-medium text-secondary-foreground shadow-lg hover:bg-secondary'>
              Recommended
            </Badge>
          </div>

          <CardContent className='flex-1 p-6 pb-0'>
            <div className='h-12 mb-4'>
              <div className='flex items-center gap-2'>
                <LinkIcon className='h-6 w-6 text-secondary' />
                <h3 className='text-lg font-semibold text-primary'>Connect via Plaid</h3>
              </div>
              <p className='flex items-center gap-2 ml-8'>
                What is Plaid?{' '}
                <CustomTooltip content='Plaid lets you connect your financial accounts to apps and services to help them provide products and services to you. https://plaid.com/what-is-plaid/'>
                  <Info className='size-4' />
                </CustomTooltip>
              </p>
            </div>

            <div className='mb-4 flex items-center gap-4 rounded-lg bg-secondary/10 px-3 py-2'>
              <CircleCheckBig className='h-5 w-5 shrink-0 text-secondary' />
              <p className='leading-tight font-medium text-primary'>Fastest and most secure way to link your bank</p>
            </div>

            <ul className='space-y-2 text-lg text-muted-foreground'>
              <li className='flex items-center gap-2'>
                <Check className='h-4 w-4 text-secondary' />
                <span>Automatic transaction import</span>
              </li>
              <li className='flex items-center gap-2'>
                <Check className='h-4 w-4 text-secondary' />
                <span>Real-time balance updates</span>
              </li>
              <li className='flex items-center gap-2'>
                <Check className='h-4 w-4 text-secondary' />
                <span>Bank-level encryption</span>
              </li>
              <li className='flex items-center gap-2'>
                <Check className='h-4 w-4 text-secondary' />
                <span>Trusted by major banks</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handlePlaidClick}
              className='h-11 w-full rounded-lg bg-secondary whitespace-nowrap text-secondary-foreground hover:bg-secondary/80'
            >
              <span className='mr-2'>Continue with Plaid</span>
              <ArrowRight className='size-4' />
            </Button>
          </CardFooter>
        </Card>

        <Card className='relative flex flex-col overflow-hidden border-secondary max-w-sm bg-linear-to-br from-white via-secondary/10 to-secondary/40'>
          <CardContent className='flex-1 p-6 pb-0'>
            <div className='h-12 mb-4'>
              <div className='flex items-center gap-2'>
                <LinkIcon className='h-6 w-6 text-secondary' />
                <h3 className='text-lg font-semibold text-primary'>Add Manually</h3>
              </div>
            </div>
            <div className='mb-4 flex items-center gap-4 rounded-lg bg-secondary/10 px-3 py-2'>
              <CircleCheckBig className='size-5 shrink-0 text-secondary' />
              <p className='leading-tight font-medium text-primary'>
                For accounts you can&apos;t or prefer not to link with Plaid, choose this option.
              </p>
            </div>

            <ul className='space-y-2 text-lg text-muted-foreground'>
              <li className='flex items-center gap-2'>
                <Check className='size-4 text-secondary' />
                <span>Add account details manually</span>
              </li>
              <li className='flex items-center gap-2'>
                <Check className='size-4 text-secondary' />
                <span>No automatic updates</span>
              </li>
              <li className='flex items-center gap-2'>
                <Check className='size-4 text-secondary' />
                <span>Balances not real-time</span>
              </li>
              <li className='flex items-center gap-2'>
                <Check className='size-4 text-secondary' />
                <span>Best for offline assets (e.g., Real Estate)</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              className='h-11 w-full rounded-lg bg-secondary whitespace-nowrap text-secondary-foreground hover:bg-secondary/80'
              onClick={handleManualClick}
            >
              <span className='mr-2'>Connect manually</span>
              <ArrowRight className='size-4' />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
