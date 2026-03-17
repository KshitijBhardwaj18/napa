'use client';

import React, { useState } from 'react';
import { Button } from '@repo/ui/components/button';
import { DownloadReportDialog } from './DownloadReportDialog';

interface DownloadReportCardProps {
  title?: string;
  subtitle?: string;
}

const DownloadReportCard = ({
  title = 'Download Your Financial Report',
  subtitle = 'Download a complete report of your finances',
}: DownloadReportCardProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className='border border-secondary/20 bg-secondary/5 rounded-lg p-4 flex items-center justify-between'>
      <div>
        <p className='font-semibold'>{title}</p>
        <p className='text-sm'>{subtitle}</p>
      </div>
      <div>
        <Button variant='secondary' size='lg' onClick={() => setIsDialogOpen(true)}>
          Download PDF
        </Button>
      </div>

      <DownloadReportDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} />
    </div>
  );
};

export default DownloadReportCard;
