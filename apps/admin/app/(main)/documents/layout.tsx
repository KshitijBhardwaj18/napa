import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Document Management | Sentinel',
  description: 'Manage document versions for Privacy Policy and Terms and Conditions',
};

const DocumentsLayout = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default DocumentsLayout;
