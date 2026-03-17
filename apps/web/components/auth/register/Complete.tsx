'use client';

import { Button } from '@repo/ui/components/button';
import { Card, CardContent } from '@repo/ui/components/card';
import { Separator } from '@repo/ui/components/separator';
import { CheckCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const Complete = () => {
  return (
    <Card className='w-full max-w-2xl overflow-hidden'>
      <CardContent>
        <div className='flex flex-col items-center text-center space-y-4'>
          <div className='bg-green-100 rounded-full p-4'>
            <CheckCircle className='h-8 w-8 text-green-600' strokeWidth={2.5} />
          </div>

          <h1 className='text-primary text-2xl font-bold tracking-tight'>All set! Your Sentinel account is ready.</h1>

          <p className='text-primary text-sm'>
            Welcome to Sentinel! You can now start monitoring your finances securely and easily.
          </p>

          <Separator />

          <div className='relative w-full overflow-hidden rounded-lg'>
            <Image
              src='/images/register-complete.jpg'
              alt='Welcome to Sentinel'
              width={1000}
              height={1000}
              className='object-cover h-60 w-full'
            />
          </div>

          <div className='flex w-full flex-col gap-3 mt-6'>
            <Button asChild className='w-full'>
              <Link href='/'>Go to Dashboard</Link>
            </Button>

            <Button asChild variant='outline' className='w-full'>
              <Link href='/tour'>Take a Quick 2-Minute Tour</Link>
            </Button>
          </div>

          <p className='text-primary text-sm'>
            Need help? Contact us at{' '}
            <a href='mailto:support@sentinelmoney.ai' className='text-primary hover:underline'>
              support@sentinelmoney.ai
            </a>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default Complete;
