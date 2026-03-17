import React from 'react';
import { Metadata } from 'next';
import DelegatesComponent from '@/components/delegates/DelegatesComponent';

export const metadata: Metadata = {
  title: 'Delegates | Sentinel',
  description: 'Delegates | Sentinel',
};

const DelegatesPage = () => {
  return <DelegatesComponent />;
};

export default DelegatesPage;
