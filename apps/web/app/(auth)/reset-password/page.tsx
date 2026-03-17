import ResetPassword from '@/components/auth/ResetPassword';
import { AuthService } from '@/services';
import { notFound, redirect } from 'next/navigation';
import React from 'react';

const ResetPasswordPage = async ({ searchParams }: { searchParams: Promise<{ token: string }> }) => {
  const params = await searchParams;
  const token = params.token;

  if (!token) {
    return redirect('/');
  }

  try {
    await AuthService.verifyResetPasswordToken(token);
  } catch (error) {
    return notFound();
  }

  return <ResetPassword token={token} />;
};

export default ResetPasswordPage;
