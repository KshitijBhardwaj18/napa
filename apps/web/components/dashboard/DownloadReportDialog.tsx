'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import LoadingButton from '@/components/general/LoadingButton';
import { useDownloadPdfReport, useGetReportHistory } from '@/queries/reports';
import { Button } from '@repo/ui/components/button';

interface DownloadReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_SELECTION = 'current';

export const DownloadReportDialog = ({ isOpen, onClose }: DownloadReportDialogProps) => {
  const [selectedValue, setSelectedValue] = useState<string>(DEFAULT_SELECTION);

  const { data: reportHistory, isLoading: isLoadingHistory } = useGetReportHistory();
  const { mutate: downloadCurrentPdf, isPending: isDownloadingCurrent } = useDownloadPdfReport();

  const isDownloading = isDownloadingCurrent;

  const handleDownload = () => {
    if (selectedValue === DEFAULT_SELECTION) {
      downloadCurrentPdf(undefined, {
        onSettled: () => onClose(),
      });
    } else {
      window.open(selectedValue, '_blank');
      onClose();
      setSelectedValue(DEFAULT_SELECTION);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
      setTimeout(() => setSelectedValue(DEFAULT_SELECTION), 200);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className='w-full max-w-lg space-y-2'>
        <DialogHeader>
          <DialogTitle className='text-left'>Download Financial Report</DialogTitle>
          <DialogDescription>
            Choose which period you would like to download. The current report includes data from the last 30 days.
          </DialogDescription>
        </DialogHeader>

        <div className='flex flex-col gap-2'>
          <p className='text-sm font-medium text-primary'>Report period</p>
          <Select value={selectedValue} onValueChange={setSelectedValue} disabled={isLoadingHistory || isDownloading}>
            <SelectTrigger className='w-full'>
              <SelectValue placeholder='Select a report period' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DEFAULT_SELECTION}>Last 30 Days</SelectItem>

              {reportHistory?.map((report) => {
                const date = new Date(report.reportDate);
                const formattedDate = date.toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                });

                return (
                  <SelectItem key={report.id} value={report.s3Url}>
                    {formattedDate}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => handleOpenChange(false)} disabled={isDownloading}>
            Cancel
          </Button>
          <LoadingButton onClick={handleDownload} isLoading={isDownloading}>
            {selectedValue === DEFAULT_SELECTION ? 'Download PDF' : 'View PDF'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
