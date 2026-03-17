import { Injectable } from '@nestjs/common';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as echarts from 'echarts';
import { createCanvas } from '@napi-rs/canvas';
import { ReportData } from './reports.service';
import { enumToText } from 'src/common/utils/string';

@Injectable()
export class PdfGeneratorService {
  private readonly PAGE_WIDTH = 210; // A4 width in mm
  private readonly PAGE_HEIGHT = 297; // A4 height in mm
  private readonly MARGIN = 15;
  private readonly CONTENT_WIDTH = 210 - 15 * 2; // PAGE_WIDTH - MARGIN * 2
  private readonly FOOTER_HEIGHT = 15;

  generate(data: ReportData): Buffer {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    let y = this.addHeader(doc, data);

    // --- Section: Financial Summary ---
    y = this.addSectionTitle(doc, 'Financial Summary', y);
    y = this.addFinancialSummaryTable(doc, data, y);

    // --- Section: Net Worth Trend Chart ---
    if (data.netWorthTrend?.trend?.length > 0) {
      y = this.addNetWorthTrendChart(doc, data, y);
    }

    // --- Section: Inflow / Outflow Chart ---
    if (data.inflowOutflowSummary?.cashflow?.length > 0) {
      y = this.addInflowOutflowChart(doc, data, y);
    }

    // --- Section: Assets Breakdown ---
    y = this.addSectionTitle(doc, 'Assets Breakdown', y);
    y = this.addAssetsBreakdownTable(doc, data, y);

    // --- Section: Liabilities Breakdown ---
    y = this.addSectionTitle(doc, 'Liabilities Breakdown', y);
    y = this.addLiabilitiesBreakdownTable(doc, data, y);

    // --- Section: Financial Alerts Summary ---
    y = this.addSectionTitle(doc, 'Financial Alerts Summary', y);
    y = this.addAlertsSummaryTable(doc, data, y);

    // --- Section: Alert Details ---
    y = this.addSectionTitle(doc, 'Alert Details', y);
    y = this.addAlertDetailsTable(doc, data, y);

    // --- Section: Accounts Added (Past Month) ---
    y = this.addSectionTitle(doc, 'Accounts Added (Past Month)', y);
    y = this.addRecentAccountsTable(doc, data, y);

    // --- Section: Delegates Added (Past Month) ---
    y = this.addSectionTitle(doc, 'Delegates Added (Past Month)', y);
    y = this.addRecentDelegatesTable(doc, data, y);

    // Add page numbers to all pages
    this.addPageNumbers(doc);

    // Output as buffer
    const arrayBuffer = doc.output('arraybuffer');
    return Buffer.from(arrayBuffer);
  }

  // ──────────────────────────────────────────────
  // Header
  // ──────────────────────────────────────────────

  private addHeader(doc: jsPDF, data: ReportData): number {
    let y = this.MARGIN + 10;

    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('Financial Report', this.PAGE_WIDTH / 2, y, { align: 'center' });
    y += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Prepared for: ${data.userName}`, this.PAGE_WIDTH / 2, y, { align: 'center' });
    y += 6;

    doc.text(`Generated on: ${this.formatDate(data.generatedAt)}`, this.PAGE_WIDTH / 2, y, { align: 'center' });
    y += 4;

    // Divider line
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(this.MARGIN, y, this.PAGE_WIDTH - this.MARGIN, y);
    y += 6;

    // Disclaimer
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      'This information is for educational/informational purposes only and does not constitute financial, investment, or tax advice.',
      this.PAGE_WIDTH / 2,
      y,
      { align: 'center', maxWidth: this.CONTENT_WIDTH }
    );
    doc.setTextColor(0, 0, 0);
    y += 10;

    return y;
  }

  // ──────────────────────────────────────────────
  // Section Title Helper
  // ──────────────────────────────────────────────

  private addSectionTitle(doc: jsPDF, title: string, y: number): number {
    // Check if we need a new page (title + at least some content room)
    if (y > this.PAGE_HEIGHT - this.FOOTER_HEIGHT - 40) {
      doc.addPage();
      y = this.MARGIN;
    }

    y += 4;

    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 138); // Dark blue
    doc.text(title, this.MARGIN, y);
    doc.setTextColor(0, 0, 0);
    y += 2;

    // Underline
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.3);
    doc.line(this.MARGIN, y, this.MARGIN + doc.getTextWidth(title), y);
    y += 4;

    doc.setFont('helvetica', 'normal');
    return y;
  }

  // ──────────────────────────────────────────────
  // Financial Summary Table
  // ──────────────────────────────────────────────

  private addFinancialSummaryTable(doc: jsPDF, data: ReportData, y: number): number {
    const summary = data.financialSummary;

    autoTable(doc, {
      startY: y,
      head: [['Metric', 'Value']],
      body: [
        ['Total Assets', this.formatCurrency(summary.totalAssets)],
        ['Total Liabilities', this.formatCurrency(summary.totalLiabilities)],
        ['Net Worth', this.formatCurrency(summary.netWorth)],
        ['Insurance Coverage', this.formatCurrency(summary.totalInsuranceCoverage)],
      ],
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 80 },
        1: { halign: 'right' },
      },
      margin: { left: this.MARGIN, right: this.MARGIN },
    });

    return (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  }

  // ──────────────────────────────────────────────
  // Net Worth Trend Chart
  // ──────────────────────────────────────────────

  private addNetWorthTrendChart(doc: jsPDF, data: ReportData, y: number): number {
    y = this.addSectionTitle(doc, 'Net Worth Trend (Past 1 Year)', y);

    const trend = data.netWorthTrend.trend;
    const width = 1600; // 2x Retina resolution
    const height = 800; // 2x Retina resolution

    const canvas = createCanvas(width, height) as unknown as HTMLCanvasElement;
    const chart = echarts.init(canvas);

    const option = {
      animation: false,
      backgroundColor: '#ffffff',
      textStyle: { fontFamily: 'sans-serif' },
      legend: {
        data: ['Net Worth', 'Assets', 'Liabilities'],
        bottom: 0,
        icon: 'circle',
        itemWidth: 20,
        itemHeight: 20,
        textStyle: { fontSize: 24, color: '#444' },
      },
      grid: { left: '3%', right: '4%', bottom: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: trend.map((t) => t.bucket),
        axisLine: { lineStyle: { color: '#ccc', width: 2 } },
        axisLabel: { color: '#666', fontSize: 26, margin: 16 },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { type: 'dashed', color: '#eee', width: 2 } },
        axisLabel: {
          color: '#666',
          fontSize: 26,
          margin: 16,
          formatter: (value: number) => this.formatShortCurrency(value),
        },
      },
      series: [
        {
          name: 'Net Worth',
          type: 'line',
          smooth: true,
          showSymbol: true,
          symbolSize: 16,
          itemStyle: { color: '#3b82f6' }, // blue-500
          lineStyle: { width: 6 },
          label: {
            show: true,
            position: 'top',
            color: '#3b82f6',
            fontSize: 20,
            formatter: (params: { value?: number }) => (params.value ? this.formatShortCurrency(params.value) : ''),
          },
          data: trend.map((t) => (t.netWorth !== null && t.netWorth !== undefined ? t.netWorth : null)),
        },
        {
          name: 'Assets',
          type: 'line',
          smooth: true,
          showSymbol: true,
          symbolSize: 16,
          itemStyle: { color: '#9333ea' }, // purple-600
          lineStyle: { width: 6 },
          label: {
            show: true,
            position: 'top',
            color: '#9333ea',
            fontSize: 20,
            formatter: (params: { value?: number }) => (params.value ? this.formatShortCurrency(params.value) : ''),
          },
          data: trend.map((t) => (t.assets !== null && t.assets !== undefined ? t.assets : null)),
        },
        {
          name: 'Liabilities',
          type: 'line',
          smooth: true,
          showSymbol: true,
          symbolSize: 16,
          itemStyle: { color: '#f97316' }, // orange-500
          lineStyle: { width: 6 },
          label: {
            show: true,
            position: 'top',
            color: '#f97316',
            fontSize: 20,
            formatter: (params: { value?: number }) => (params.value ? this.formatShortCurrency(params.value) : ''),
          },
          data: trend.map((t) => (t.liabilities !== null && t.liabilities !== undefined ? t.liabilities : null)),
        },
      ],
    };

    chart.setOption(option);

    const base64Image = canvas.toDataURL('image/png');

    // Scale down to fit PDF width
    const pdfImageWidth = this.CONTENT_WIDTH;
    const pdfImageHeight = (height / width) * pdfImageWidth;

    // Check if we need a new page for the image
    if (y + pdfImageHeight > this.PAGE_HEIGHT - this.FOOTER_HEIGHT) {
      doc.addPage();
      y = this.MARGIN;
    }

    doc.addImage(base64Image, 'PNG', this.MARGIN, y, pdfImageWidth, pdfImageHeight);

    // Cleanup
    chart.dispose();

    return y + pdfImageHeight + 10;
  }

  // ──────────────────────────────────────────────
  // Inflow / Outflow Chart
  // ──────────────────────────────────────────────

  private addInflowOutflowChart(doc: jsPDF, data: ReportData, y: number): number {
    // Check if we need a new page for title + huge chart
    const estimatedHeight = (400 / 800) * this.CONTENT_WIDTH + 10;
    if (y + estimatedHeight > this.PAGE_HEIGHT - this.FOOTER_HEIGHT) {
      doc.addPage();
      y = this.MARGIN;
    }

    y = this.addSectionTitle(doc, 'Inflow / Outflow (Past 1 Year)', y);

    const cashflow = data.inflowOutflowSummary.cashflow;
    const width = 1600; // 2x Retina resolution
    const height = 800; // 2x Retina resolution

    const canvas = createCanvas(width, height) as unknown as HTMLCanvasElement;
    const chart = echarts.init(canvas);

    const option = {
      animation: false,
      backgroundColor: '#ffffff',
      textStyle: { fontFamily: 'sans-serif' },
      legend: {
        data: ['Inflow', 'Outflow'],
        bottom: 0,
        icon: 'circle',
        itemWidth: 20,
        itemHeight: 20,
        textStyle: { fontSize: 24, color: '#444' },
      },
      grid: { left: '3%', right: '4%', bottom: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: cashflow.map((c) => c.bucket),
        axisLine: { lineStyle: { color: '#ccc', width: 2 } },
        axisLabel: { color: '#666', fontSize: 26, margin: 16 },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { type: 'dashed', color: '#eee', width: 2 } },
        axisLabel: {
          color: '#666',
          fontSize: 26,
          margin: 16,
          formatter: (value: number) => this.formatShortCurrency(value),
        },
      },
      series: [
        {
          name: 'Inflow',
          type: 'bar',
          barGap: '10%',
          itemStyle: { color: '#2563eb', borderRadius: [8, 8, 0, 0] }, // blue-600
          label: {
            show: true,
            position: 'top',
            color: '#2563eb',
            fontSize: 20,
            formatter: (params: { value?: number }) => (params.value ? this.formatShortCurrency(params.value) : ''),
          },
          data: cashflow.map((c) => c.inflow ?? 0),
        },
        {
          name: 'Outflow',
          type: 'bar',
          itemStyle: { color: '#fbbf24', borderRadius: [8, 8, 0, 0] }, // amber-400
          label: {
            show: true,
            position: 'top',
            color: '#fbbf24',
            fontSize: 20,
            formatter: (params: { value?: number }) => (params.value ? this.formatShortCurrency(params.value) : ''),
          },
          data: cashflow.map((c) => c.outflow ?? 0),
        },
      ],
    };

    chart.setOption(option);

    const base64Image = canvas.toDataURL('image/png');

    const pdfImageWidth = this.CONTENT_WIDTH;
    const pdfImageHeight = (height / width) * pdfImageWidth;

    doc.addImage(base64Image, 'PNG', this.MARGIN, y, pdfImageWidth, pdfImageHeight);

    // Cleanup
    chart.dispose();

    return y + pdfImageHeight + 10;
  }

  // ──────────────────────────────────────────────
  // Assets Breakdown
  // ──────────────────────────────────────────────

  private addAssetsBreakdownTable(doc: jsPDF, data: ReportData, y: number): number {
    const b = data.financialSummary.assetsBreakdown;

    autoTable(doc, {
      startY: y,
      head: [['Category', 'Accounts', 'Value']],
      body: [
        ['Bank Accounts', String(b.bankAccounts.count), this.formatCurrency(b.bankAccounts.value)],
        ['Investment (Taxable)', String(b.investmentTaxable.count), this.formatCurrency(b.investmentTaxable.value)],
        ['Investment (Pre-Tax)', String(b.investmentPreTax.count), this.formatCurrency(b.investmentPreTax.value)],
        ['Real Estate', String(b.realEstate.count), this.formatCurrency(b.realEstate.value)],
        ['Insurance', String(b.insurance.count), this.formatCurrency(b.insurance.value)],
      ],
      foot: [
        [
          { content: 'Total', styles: { halign: 'left' } },
          {
            content: String(
              b.bankAccounts.count +
                b.investmentTaxable.count +
                b.investmentPreTax.count +
                b.realEstate.count +
                b.insurance.count
            ),
            styles: { halign: 'center' },
          },
          {
            content: this.formatCurrency(
              b.bankAccounts.value +
                b.investmentTaxable.value +
                b.investmentPreTax.value +
                b.realEstate.value +
                b.insurance.value
            ),
            styles: { halign: 'right' },
          },
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
      footStyles: { fillColor: [240, 240, 245], fontStyle: 'bold', textColor: [30, 58, 138] },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'right' },
      },
      margin: { left: this.MARGIN, right: this.MARGIN },
    });

    return (doc as any).lastAutoTable.finalY + 6;
  }

  // ──────────────────────────────────────────────
  // Liabilities Breakdown
  // ──────────────────────────────────────────────

  private addLiabilitiesBreakdownTable(doc: jsPDF, data: ReportData, y: number): number {
    const b = data.financialSummary.liabilitiesBreakdown;

    autoTable(doc, {
      startY: y,
      head: [['Category', 'Accounts', 'Value']],
      body: [
        ['Mortgage', String(b.mortgage.count), this.formatCurrency(b.mortgage.value)],
        ['Credit Card', String(b.creditCard.count), this.formatCurrency(b.creditCard.value)],
        ['Loan', String(b.loan.count), this.formatCurrency(b.loan.value)],
      ],
      foot: [
        [
          { content: 'Total', styles: { halign: 'left' } },
          {
            content: String(b.mortgage.count + b.creditCard.count + b.loan.count),
            styles: { halign: 'center' },
          },
          {
            content: this.formatCurrency(b.mortgage.value + b.creditCard.value + b.loan.value),
            styles: { halign: 'right' },
          },
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
      footStyles: { fillColor: [240, 240, 245], fontStyle: 'bold', textColor: [30, 58, 138] },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'right' },
      },
      margin: { left: this.MARGIN, right: this.MARGIN },
    });

    return (doc as any).lastAutoTable.finalY + 6;
  }

  // ──────────────────────────────────────────────
  // Alerts Summary
  // ──────────────────────────────────────────────

  private addAlertsSummaryTable(doc: jsPDF, data: ReportData, y: number): number {
    const summary = data.alertsSummary;

    const body = summary.metrics.map((m) => [enumToText(m.riskLevel, false), String(m.count)]);
    body.push(['Resolved', String(summary.resolvedCount)]);

    autoTable(doc, {
      startY: y,
      head: [['Risk Level', 'Count']],
      body,
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        1: { halign: 'center' },
      },
      didParseCell: (hookData) => {
        if (hookData.section === 'body' && hookData.column.index === 0) {
          const level = hookData.cell.raw as string;
          hookData.cell.styles.textColor = this.getRiskLevelColor(level);
          hookData.cell.styles.fontStyle = 'bold';
        }
      },
      margin: { left: this.MARGIN, right: this.MARGIN },
    });

    return (doc as any).lastAutoTable.finalY + 6;
  }

  // ──────────────────────────────────────────────
  // Alert Details
  // ──────────────────────────────────────────────

  private addAlertDetailsTable(doc: jsPDF, data: ReportData, y: number): number {
    const alerts = data.alertsSummary.alerts;

    if (alerts.length === 0) {
      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      doc.text('No financial alerts found.', this.MARGIN, y);
      doc.setTextColor(0, 0, 0);
      return y + 8;
    }

    autoTable(doc, {
      startY: y,
      head: [['Issue', 'Description', 'Severity', 'Date', 'Status']],
      body: alerts.map((alert) => [
        alert.title,
        alert.description,
        enumToText(alert.severity, false),
        this.formatDate(alert.timestamp),
        alert.isResolved ? `Resolved (${this.formatDate(alert.resolvedAt)})` : 'Unresolved',
      ]),
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 50 },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 28, halign: 'center' },
        4: { cellWidth: 35, halign: 'center' },
      },
      didParseCell: (hookData) => {
        if (hookData.section === 'body' && hookData.column.index === 2) {
          const level = hookData.cell.raw as string;
          hookData.cell.styles.textColor = this.getRiskLevelColor(level);
          hookData.cell.styles.fontStyle = 'bold';
        }
        if (hookData.section === 'body' && hookData.column.index === 4) {
          const status = hookData.cell.raw as string;
          if (status === 'Unresolved') {
            hookData.cell.styles.textColor = [220, 38, 38]; // red
          } else {
            hookData.cell.styles.textColor = [22, 163, 74]; // green
          }
        }
      },
      margin: { left: this.MARGIN, right: this.MARGIN },
    });

    return (doc as any).lastAutoTable.finalY + 6;
  }

  // ──────────────────────────────────────────────
  // Recent Accounts
  // ──────────────────────────────────────────────

  private addRecentAccountsTable(doc: jsPDF, data: ReportData, y: number): number {
    if (data.recentAccounts.length === 0) {
      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      doc.text('No accounts added in the past month.', this.MARGIN, y);
      doc.setTextColor(0, 0, 0);
      return y + 8;
    }

    autoTable(doc, {
      startY: y,
      head: [['Account Name', 'Type', 'Subtype', 'Institution', 'Date Added']],
      body: data.recentAccounts.map((account) => [
        account.name,
        enumToText(account.type, false),
        enumToText(account.subtype, false),
        account.institution,
        this.formatDate(account.addedAt),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      margin: { left: this.MARGIN, right: this.MARGIN },
    });

    return (doc as any).lastAutoTable.finalY + 6;
  }

  // ──────────────────────────────────────────────
  // Recent Delegates
  // ──────────────────────────────────────────────

  private addRecentDelegatesTable(doc: jsPDF, data: ReportData, y: number): number {
    if (data.recentDelegates.length === 0) {
      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      doc.text('No delegates added in the past month.', this.MARGIN, y);
      doc.setTextColor(0, 0, 0);
      return y + 8;
    }

    autoTable(doc, {
      startY: y,
      head: [['Name', 'Email', 'Relationship', 'Permission Level', 'Status', 'Date Added']],
      body: data.recentDelegates.map((delegate) => [
        delegate.name,
        delegate.email,
        delegate.relationship,
        enumToText(delegate.permissionLevel, false),
        delegate.status,
        this.formatDate(delegate.addedAt),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7.5 },
      margin: { left: this.MARGIN, right: this.MARGIN },
    });

    return (doc as any).lastAutoTable.finalY + 6;
  }

  // ──────────────────────────────────────────────
  // Page Numbers
  // ──────────────────────────────────────────────

  private addPageNumbers(doc: jsPDF): void {
    const totalPages = doc.getNumberOfPages();

    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(150, 150, 150);

      const pageStr = `Page ${i} of ${totalPages}`;
      doc.text(pageStr, this.PAGE_WIDTH / 2, this.PAGE_HEIGHT - 8, { align: 'center' });

      // Footer line
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(this.MARGIN, this.PAGE_HEIGHT - 12, this.PAGE_WIDTH - this.MARGIN, this.PAGE_HEIGHT - 12);

      doc.setTextColor(0, 0, 0);
    }
  }

  // ──────────────────────────────────────────────
  // Formatting Helpers
  // ──────────────────────────────────────────────

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  private formatShortCurrency(value: number): string {
    if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(1)}k`;
    return `$${value}`;
  }

  private formatDate(date: Date | null): string {
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  }

  private getRiskLevelColor(level: string): [number, number, number] {
    const normalized = level.toUpperCase();
    switch (normalized) {
      case 'CRITICAL':
        return [153, 27, 27]; // dark red
      case 'HIGH':
        return [220, 38, 38]; // red
      case 'MEDIUM':
        return [217, 119, 6]; // amber
      case 'LOW':
        return [22, 163, 74]; // green
      case 'RESOLVED':
        return [100, 116, 139]; // slate
      default:
        return [0, 0, 0];
    }
  }
}
