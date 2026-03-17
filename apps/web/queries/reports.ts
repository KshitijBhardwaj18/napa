import { ReportsService } from '@/services';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

const reportQueryKeys = {
  all: ['reports'] as const,
  history: () => [...reportQueryKeys.all, 'history'] as const,
};

export const useDownloadPdfReport = () => {
  return useMutation({
    mutationFn: () => ReportsService.downloadPdfReport(),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `financial-report-${dateStr}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    onError: () => {
      toast.error('Failed to download report. Please try again.');
    },
  });
};

export const useGetReportHistory = () => {
  return useQuery({
    queryKey: reportQueryKeys.history(),
    queryFn: () => ReportsService.getReportHistory(),
  });
};
