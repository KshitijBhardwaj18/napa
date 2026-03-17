import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DelegateService } from '@/services';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AlertCircle } from 'lucide-react';
import Logout from '@/components/Logout';
import DelegateRegister from '@/components/auth/delegate/DelegateRegister';

export const metadata: Metadata = {
  title: 'Delegate Accept | Sentinel',
  description: 'Delegate Accept | Sentinel',
};

const DelegateRegisterPage = async ({ searchParams }: { searchParams: Promise<{ token: string }> }) => {
  const params = await searchParams;
  const token = params.token;
  const session = await getServerSession(authOptions);

  if (!token) {
    return notFound();
  }

  try {
    await DelegateService.isInviteCodeValid(token);
  } catch (error) {
    return notFound();
  }

  if (session) {
    const callbackUrl = `/delegate/register?token=${token}`;
    return (
      <Card className='w-full max-w-2xl'>
        <CardHeader className='flex flex-row items-center justify-center gap-2'>
          <AlertCircle className='size-8 text-red-500' />
          <CardTitle className='text-center'>Active Session Detected</CardTitle>
        </CardHeader>
        <CardContent className='text-center space-y-5'>
          <p className='text-primary text-lg'>You are logged in as {session.user?.email}. Please log out to register</p>
          <Logout callbackUrl={callbackUrl} />
        </CardContent>
      </Card>
    );
  }

  return <DelegateRegister token={token} />;
};

export default DelegateRegisterPage;
