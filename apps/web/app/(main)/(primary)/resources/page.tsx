import ResourcesComponent from '@/components/resources/ResourcesComponent';
import { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Resources | Sentinel',
  description: 'Resources | Sentinel',
};

const ResourcesPage = () => {
  return <ResourcesComponent />;
};

export default ResourcesPage;
