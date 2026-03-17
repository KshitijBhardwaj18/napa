'use client';
import { AddAccountOptions } from '@/components/accounts/AddAccountOptions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@repo/ui/components/card';
import { ArrowLeft, Info } from 'lucide-react';
import React from 'react';
import { Button } from '@repo/ui/components/button';
import { useRedirect } from '@/hooks/useRedirect';

const AddAccountPage = () => {
  const { goBack } = useRedirect();
  return (
    <div className='flex flex-1 justify-center items-center'>
      <Card className='max-w-6xl mx-auto'>
        <CardHeader className='flex items-center gap-4'>
          <Button variant='outline' size='icon' onClick={() => goBack()}>
            <ArrowLeft className='size-5' />
          </Button>
          <div>
            <CardTitle>Choose Connection Method</CardTitle>
            <CardDescription>Choose the method that works best for you.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <AddAccountOptions />
        </CardContent>
        <CardFooter>
          <div className='flex items-center justify-between gap-2 text-sm text-muted-foreground'>
            <p>Your data is encrypted and protected at all times</p>
            <Info className='h-4 w-4' />
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AddAccountPage;
