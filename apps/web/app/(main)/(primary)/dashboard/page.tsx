import React from 'react';

import { Metadata } from 'next';
import DashboardComponent from '@/components/dashboard/DashboardComponent';

export const metadata: Metadata = {
  title: 'Dashboard | Sentinel',
  description: 'Dashboard | Sentinel',
};

const DashboardPage = () => {
  return <DashboardComponent />;
};

export default DashboardPage;
