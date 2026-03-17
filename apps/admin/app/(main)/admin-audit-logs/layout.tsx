import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Audit Logs | Sentinel',
  description: 'View audit logs for admin actions across the platform',
};

const AuditLogsLayout = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default AuditLogsLayout;
