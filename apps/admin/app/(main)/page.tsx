'use client';
import React, { useLayoutEffect } from 'react';
import GlobalLoading from '../loading';
import { useRedirect } from '@/hooks/useRedirect';

const MainPage = () => {
  const { redirectToDocuments } = useRedirect();

  useLayoutEffect(() => {
    redirectToDocuments();
  }, [redirectToDocuments]);

  return <GlobalLoading />;
};

export default MainPage;
