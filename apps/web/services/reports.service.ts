import { ApiClient } from '@/lib/api-client';

export interface ReportHistoryResponse {
  id: string;
  reportDate: string;
  s3Url: string;
}

export class ReportsService {
  static async downloadPdfReport(): Promise<Blob> {
    return await ApiClient.getBlob('/api/reports/pdf');
  }

  static async getReportHistory() {
    return await ApiClient.get<ReportHistoryResponse[]>('/api/reports/history');
  }
}
