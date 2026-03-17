import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { PdfGeneratorService } from 'src/reports/services/pdf-generator.service';
import { Response } from 'express';
import { AccountType, DelegateStatus, Delegate, RiskLevel, User } from '@repo/db';
import { PeriodGranularity } from 'src/dashboard/dto/period-query.dto';
import { FullAccount } from 'src/accounts/types';
import { AccountsService } from 'src/accounts/services/accounts.service';
import { CrudService as DelegateService } from 'src/delegate/services/crud.service';
import { InflowOutflowService } from 'src/dashboard/services/inflow-outflow.service';
import { NetWorthTrendService } from 'src/dashboard/services/networth-trend.service';

export interface FinancialSummaryData {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  totalInsuranceCoverage: number;
  assetsBreakdown: {
    bankAccounts: { count: number; value: number };
    investmentTaxable: { count: number; value: number };
    investmentPreTax: { count: number; value: number };
    realEstate: { count: number; value: number };
    insurance: { count: number; value: number };
  };
  liabilitiesBreakdown: {
    mortgage: { count: number; value: number };
    creditCard: { count: number; value: number };
    loan: { count: number; value: number };
  };
}

export interface AlertReportItem {
  title: string;
  description: string;
  severity: string;
  alertType: string;
  timestamp: Date;
  isResolved: boolean;
  resolvedAt: Date | null;
}

export interface AlertsSummaryData {
  metrics: { riskLevel: string; count: number }[];
  resolvedCount: number;
  alerts: AlertReportItem[];
}

export interface RecentAccountItem {
  name: string;
  type: string;
  subtype: string;
  institution: string;
  addedAt: Date;
}

export interface RecentDelegateItem {
  name: string;
  email: string;
  relationship: string;
  permissionLevel: string;
  status: string;
  addedAt: Date;
}

export interface InflowOutflowData {
  cashflow: { bucket: string; inflow: number; outflow: number }[];
  total: { inflow: number; outflow: number; saved: number };
}

export interface NetWorthTrendData {
  trend: { bucket: string; assets: number | null; liabilities: number | null; netWorth: number | null }[];
}

export interface ReportData {
  generatedAt: Date;
  userName: string;
  financialSummary: FinancialSummaryData;
  alertsSummary: AlertsSummaryData;
  recentAccounts: RecentAccountItem[];
  recentDelegates: RecentDelegateItem[];
  inflowOutflowSummary: InflowOutflowData;
  netWorthTrend: NetWorthTrendData;
}

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountsService: AccountsService,
    private readonly delegateService: DelegateService,
    private readonly inflowOutflowService: InflowOutflowService,
    private readonly netWorthTrendService: NetWorthTrendService,
    private readonly pdfGeneratorService: PdfGeneratorService
  ) {}

  async generateReportData(ownerUserId: string, dateRange?: { from: Date; to: Date }): Promise<ReportData> {
    const user = await this.prisma.user.findUnique({
      where: { id: ownerUserId },
      select: { firstName: true, lastName: true, email: true },
    });

    const userName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || 'User';

    const [accounts, delegates] = await Promise.all([
      this.accountsService.getAccounts(ownerUserId),
      this.delegateService.getAllDelegates(ownerUserId),
    ]);

    const periodTo = dateRange?.to ?? new Date();
    const periodFrom = dateRange?.from ?? new Date();
    if (!dateRange) {
      periodFrom.setDate(periodTo.getDate() - 30);
    }

    const periodToDate = new Date(periodTo);
    const periodFromDate = new Date(periodToDate);
    periodFromDate.setFullYear(periodToDate.getFullYear() - 1);

    const periodQueryDto = {
      fromDate: periodFromDate.toISOString(),
      toDate: periodToDate.toISOString(),
      granularity: PeriodGranularity.MONTH,
    };

    const financialSummary = this.getFinancialSummary(accounts, periodFrom, periodTo);
    const recentAccounts = this.getRecentAccounts(accounts, periodFrom, periodTo);
    const recentDelegates = this.getRecentDelegates(delegates, periodFrom, periodTo);

    const [alertsSummary, inflowOutflowSummary, netWorthTrend] = await Promise.all([
      this.getAlertsSummary(ownerUserId, periodFrom, periodTo),
      this.inflowOutflowService.getInflowOutflow(ownerUserId, periodQueryDto),
      this.netWorthTrendService.getNetWorthTrend(ownerUserId, periodQueryDto),
    ]);

    const generatedAt = new Date();

    const report: ReportData = {
      generatedAt,
      userName,
      financialSummary,
      alertsSummary,
      recentAccounts,
      recentDelegates,
      inflowOutflowSummary,
      netWorthTrend,
    };

    return report;
  }

  async getReportHistory(ownerUserId: string) {
    const reports = await this.prisma.financialReport.findMany({
      where: { userId: ownerUserId },
      orderBy: { reportDate: 'desc' },
      select: {
        id: true,
        reportDate: true,
        s3Url: true,
      },
    });

    const reportsByMonth = new Map<string, { id: string; reportDate: Date; s3Url: string }>();

    for (const report of reports) {
      const date = new Date(report.reportDate);
      const key = `${date.getFullYear()}-${date.getMonth()}`;

      if (!reportsByMonth.has(key)) {
        reportsByMonth.set(key, report);
      }
    }

    const uniqueReports = Array.from(reportsByMonth.values()).sort(
      (a, b) => b.reportDate.getTime() - a.reportDate.getTime()
    );

    return uniqueReports;
  }

  async downloadPdf(ownerUserId: string, res: Response) {
    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(toDate.getDate() - 30);

    const reportData = await this.generateReportData(ownerUserId, { from: fromDate, to: toDate });
    const pdfBuffer = this.pdfGeneratorService.generate(reportData);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  }

  private getFinancialSummary(accounts: FullAccount[], periodFrom: Date, periodTo: Date) {
    // Initialize breakdown
    const assetsBreakdown = {
      bankAccounts: { count: 0, value: 0 },
      investmentTaxable: { count: 0, value: 0 },
      investmentPreTax: { count: 0, value: 0 },
      realEstate: { count: 0, value: 0 },
      insurance: { count: 0, value: 0 },
    };

    const liabilitiesBreakdown = {
      mortgage: { count: 0, value: 0 },
      creditCard: { count: 0, value: 0 },
      loan: { count: 0, value: 0 },
    };

    let totalInsuranceCoverage = 0;

    // Restrict to accounts within the requested reporting period
    const periodAccounts = accounts.filter((account) => {
      const createdAt = new Date(account.createdAt);
      return createdAt >= periodFrom && createdAt <= periodTo;
    });

    for (const account of periodAccounts) {
      const balance = this.getAccountBalance(account);

      switch (account.type) {
        case AccountType.BANK:
          assetsBreakdown.bankAccounts.count++;
          assetsBreakdown.bankAccounts.value += balance;
          break;
        case AccountType.INVESTMENT:
          assetsBreakdown.investmentTaxable.count++;
          assetsBreakdown.investmentTaxable.value += balance;
          break;
        case AccountType.INVESTMENT_PRETAX:
          assetsBreakdown.investmentPreTax.count++;
          assetsBreakdown.investmentPreTax.value += balance;
          break;
        case AccountType.REAL_ESTATE:
          assetsBreakdown.realEstate.count++;
          assetsBreakdown.realEstate.value +=
            account.realEstateAccount?.currentValue ?? account.realEstateAccount?.purchasePrice ?? 0;
          break;
        case AccountType.INSURANCE:
          assetsBreakdown.insurance.count++;
          assetsBreakdown.insurance.value += balance;
          totalInsuranceCoverage += account.lifeInsuranceAccount?.coverageAmount ?? 0;
          break;
        case AccountType.LIABILITY: {
          const absBalance = Math.abs(balance);
          const subtype = account.subtype;
          if (subtype === 'MORTGAGE') {
            liabilitiesBreakdown.mortgage.count++;
            liabilitiesBreakdown.mortgage.value += absBalance;
          } else if (subtype === 'CREDIT_CARD') {
            liabilitiesBreakdown.creditCard.count++;
            liabilitiesBreakdown.creditCard.value += absBalance;
          } else {
            liabilitiesBreakdown.loan.count++;
            liabilitiesBreakdown.loan.value += absBalance;
          }
          break;
        }
      }
    }

    const totalAssets =
      assetsBreakdown.bankAccounts.value +
      assetsBreakdown.investmentTaxable.value +
      assetsBreakdown.investmentPreTax.value +
      assetsBreakdown.realEstate.value +
      assetsBreakdown.insurance.value;

    const totalLiabilities =
      liabilitiesBreakdown.mortgage.value + liabilitiesBreakdown.creditCard.value + liabilitiesBreakdown.loan.value;

    return {
      totalAssets: this.round(totalAssets),
      totalLiabilities: this.round(totalLiabilities),
      netWorth: this.round(totalAssets - totalLiabilities),
      totalInsuranceCoverage: this.round(totalInsuranceCoverage),
      assetsBreakdown,
      liabilitiesBreakdown,
    };
  }

  private getAccountBalance(account: FullAccount) {
    if (account.bankAccount) return account.bankAccount.currentBalance ?? 0;
    if (account.investmentAccount) return account.investmentAccount.currentBalance ?? 0;
    if (account.investmentPreTaxAccount) return account.investmentPreTaxAccount.currentBalance ?? 0;
    if (account.liabilityAccount) return account.liabilityAccount.currentBalance ?? 0;
    if (account.lifeInsuranceAccount) return account.lifeInsuranceAccount.cashValue ?? 0;
    if (account.realEstateAccount)
      return account.realEstateAccount.currentValue ?? account.realEstateAccount.purchasePrice ?? 0;
    if (account.plaidAccount) return account.plaidAccount.currentBalance ?? 0;
    return 0;
  }

  private async getAlertsSummary(ownerUserId: string, periodFrom: Date, periodTo: Date) {
    const [unresolvedMetrics, resolvedCount, alerts] = await Promise.all([
      this.prisma.alert.groupBy({
        by: ['riskLevel'],
        _count: true,
        where: {
          userId: ownerUserId,
          riskLevel: { not: RiskLevel.NONE },
          isResolved: false,
          createdAt: {
            gte: periodFrom,
            lte: periodTo,
          },
        },
      }),
      this.prisma.alert.count({
        where: {
          userId: ownerUserId,
          riskLevel: { not: RiskLevel.NONE },
          isResolved: true,
          createdAt: {
            gte: periodFrom,
            lte: periodTo,
          },
        },
      }),
      this.prisma.alert.findMany({
        where: {
          userId: ownerUserId,
          riskLevel: { not: RiskLevel.NONE },
          createdAt: {
            gte: periodFrom,
            lte: periodTo,
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
    ]);

    const metrics = Object.values(RiskLevel)
      .filter((level) => level !== RiskLevel.NONE)
      .map((riskLevel) => ({
        riskLevel,
        count: unresolvedMetrics.find((m) => m.riskLevel === riskLevel)?._count || 0,
      }));

    return {
      metrics,
      resolvedCount,
      alerts: alerts.map((alert) => ({
        title: alert.title ?? 'N/A',
        description: alert.description ?? 'N/A',
        severity: alert.riskLevel,
        alertType: alert.alertType,
        timestamp: alert.createdAt,
        isResolved: alert.isResolved,
        resolvedAt: alert.resolvedAt,
      })),
    };
  }

  private getRecentAccounts(accounts: FullAccount[], periodFrom: Date, periodTo: Date) {
    const recentAccounts = accounts.filter((account) => {
      const createdAt = new Date(account.createdAt);
      return createdAt >= periodFrom && createdAt <= periodTo;
    });

    return recentAccounts.map((account) => {
      const subAccount =
        account.bankAccount ??
        account.investmentAccount ??
        account.investmentPreTaxAccount ??
        account.liabilityAccount ??
        account.lifeInsuranceAccount ??
        account.plaidAccount;

      return {
        name: subAccount?.accountName ?? 'Unknown',
        type: account.type,
        subtype: account.subtype,
        institution: subAccount?.institutionName ?? 'N/A',
        addedAt: account.createdAt,
      };
    });
  }

  private getRecentDelegates(delegates: (Delegate & { user: User })[], periodFrom: Date, periodTo: Date) {
    const recentDelegates = delegates.filter((delegate) => {
      const createdAt = new Date(delegate.createdAt);
      return createdAt >= periodFrom && createdAt <= periodTo && delegate.status !== DelegateStatus.REVOKED;
    });

    return recentDelegates.map((delegate) => ({
      name: [delegate.user?.firstName, delegate.user?.lastName].filter(Boolean).join(' ') || 'N/A',
      email: delegate.user?.email,
      relationship: delegate.relationship,
      permissionLevel: delegate.permissionLevel,
      status: delegate.status,
      addedAt: delegate.createdAt,
    }));
  }

  private round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
