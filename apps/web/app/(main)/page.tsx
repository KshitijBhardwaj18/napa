'use client';
import React, { useLayoutEffect } from 'react';
import GlobalLoading from '../loading';
import { useRedirect } from '@/hooks/useRedirect';

const MainPage = () => {
  const { redirectToDashboard } = useRedirect();

  useLayoutEffect(() => {
    redirectToDashboard();
  }, [redirectToDashboard]);

  return <GlobalLoading />;
};

export default MainPage;
