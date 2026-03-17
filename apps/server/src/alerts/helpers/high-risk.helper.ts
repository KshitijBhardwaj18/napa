import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { JsonObject } from '@repo/db/generated/prisma/runtime/library';
import { RiskAssessmentContext } from '../services/risk-assessment.service';
import { isCashWithdrawal, isEwalletTransaction, isOverdraftTransaction, getTransactionDate } from './detection.utils';
import { Cron, CronExpression } from '@nestjs/schedule';
import { differenceInCalendarDays, startOfDay, subMonths } from 'date-fns';
import { FullAccount } from '../services/account-health.service';
import { AccountType } from '@repo/db';

@Injectable()
export class HighRiskHelper {
  constructor(private readonly prisma: PrismaService) {}

  // account rules
  evaluateBelowMinimumBalance(account: FullAccount): boolean {
    const type = account.type;
    if (
      type === AccountType.BANK &&
      account.bankAccount &&
      account.bankAccount.minimumBalance &&
      account.bankAccount.currentBalance
    ) {
      return account.bankAccount.currentBalance < account.bankAccount.minimumBalance;
    }
    return false;
  }

  @Cron(CronExpression.EVERY_DAY_AT_1AM, {
    timeZone: 'America/New_York',
    name: 'evaluateCreditCardPaymentOverdue',
  })
  async evaluateCreditCardPaymentOverdue(account: FullAccount): Promise<boolean> {
    if (
      account.type === AccountType.LIABILITY &&
      account.liabilityAccount &&
      account.liabilityAccount?.nextPaymentDueDate &&
      account.liabilityAccount.monthlyPayment
    ) {
      const dueDate = startOfDay(new Date(account.liabilityAccount.nextPaymentDueDate));
      const today = startOfDay(new Date());

      const daysDiff = differenceInCalendarDays(today, dueDate);

      if (daysDiff <= 0) {
        return false;
      }

      if (daysDiff !== 1) {
        return false;
      }

      const previousDueDate = subMonths(dueDate, 1);

      const transactions = await this.prisma.transaction.findMany({
        where: {
          accountId: account.id,
          date: {
            gte: previousDueDate,
            lte: dueDate,
          },
        },
      });

      const hasPayment = transactions.some((tx) => tx.amount === account.liabilityAccount?.monthlyPayment);

      return !hasPayment;
    }
    return false;
  }

  evaluateHighCreditUtilization(account: FullAccount): boolean {
    if (
      account.type === AccountType.LIABILITY &&
      account.liabilityAccount?.currentBalance &&
      account.liabilityAccount?.creditLimit
    ) {
      return account.liabilityAccount.currentBalance / account.liabilityAccount.creditLimit > 0.75;
    }
    return false;
  }

  // transaction rules
  evaluateLargeDebitTransaction(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    // Only check debit transactions (outgoing payments - positive amounts)
    if (transaction.amount <= 0) return false;

    if (!userHistoricalData?.monthlyStats.length) return false;

    // Get 3-month rolling average for debit transactions
    const transactionTimestamp = getTransactionDate(context.transaction);
    const threeMonthsAgo = new Date(transactionTimestamp);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const recentDebits = userHistoricalData.transactions.filter(
      (t) => getTransactionDate(t) >= threeMonthsAgo && getTransactionDate(t) < transactionTimestamp && t.amount > 0
    );

    if (recentDebits.length === 0) return false;

    const amounts = recentDebits.map((t) => t.amount);
    const mean = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
    const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);

    return transaction.amount > mean + 2 * stdDev;
  }

  evaluateHighFrequencyMerchantPayments(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.merchantName || !userHistoricalData?.merchantStats.length) return false;

    const merchantStat = userHistoricalData.merchantStats.find(
      (stat) => stat.merchantName === transaction.merchantName
    );

    if (!merchantStat) return false;

    // Calculate 3-month average monthly transaction count for this merchant
    const transactionTimestamp = getTransactionDate(context.transaction);
    const threeMonthsAgo = new Date(transactionTimestamp);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const merchantTransactionsLast3Months = userHistoricalData.transactions.filter(
      (t) =>
        t.merchantName &&
        t.merchantName === transaction.merchantName &&
        getTransactionDate(t) >= threeMonthsAgo &&
        getTransactionDate(t) < transactionTimestamp
    );

    const monthlyGroupedTransactions = new Map<string, number>();
    merchantTransactionsLast3Months.forEach((t) => {
      const monthKey = `${t.date.getFullYear()}-${t.date.getMonth()}`;
      monthlyGroupedTransactions.set(monthKey, (monthlyGroupedTransactions.get(monthKey) || 0) + 1);
    });

    const monthlyCounts = Array.from(monthlyGroupedTransactions.values());
    if (monthlyCounts.length === 0) return false;

    const mean = monthlyCounts.reduce((sum, count) => sum + count, 0) / monthlyCounts.length;
    const variance = monthlyCounts.reduce((sum, count) => sum + Math.pow(count - mean, 2), 0) / monthlyCounts.length;
    const stdDev = Math.sqrt(variance);

    return merchantStat.monthlyCount > mean + 2 * stdDev;
  }

  evaluateMultipleWireTransferToSameAccount(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.merchantName) return false;

    // Count wire transfers and e-wallet payments to the SAME merchant/account in the past week
    const transactionTimestamp = getTransactionDate(context.transaction);
    const oneWeekAgo = new Date(transactionTimestamp);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const recentWireTransfersToSameAccount =
      userHistoricalData?.transactions.filter(
        (t) =>
          getTransactionDate(t) >= oneWeekAgo &&
          getTransactionDate(t) < transactionTimestamp &&
          t.merchantName &&
          t.merchantName === transaction.merchantName
      ) || [];

    // Including current transaction, check if >= 3 to the same account
    return recentWireTransfersToSameAccount.length + 1 >= 3;
  }

  evaluateDuplicateMerchantPayment(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.merchantName) return false;

    const transactionTimestamp = getTransactionDate(context.transaction);
    const fifteenDaysAgo = new Date(transactionTimestamp);
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);

    // Check for same amount to same merchant within 15 days
    const duplicatePayments =
      userHistoricalData?.transactions.filter(
        (t) =>
          t.merchantName &&
          t.merchantName === transaction.merchantName &&
          Math.abs(t.amount) === transaction.amount &&
          getTransactionDate(t) >= fifteenDaysAgo &&
          getTransactionDate(t) < transactionTimestamp
      ) || [];

    return duplicatePayments.length > 0;
  }

  evaluateActivityAfterInactivity(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    // Check if there was 6+ months of inactivity before this transaction
    const transactionTimestamp = getTransactionDate(context.transaction);
    const sixMonthsAgo = new Date(transactionTimestamp);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentActivity =
      userHistoricalData?.transactions.filter(
        (t) =>
          getTransactionDate(t) >= sixMonthsAgo &&
          getTransactionDate(t) < transactionTimestamp &&
          t.accountId === transaction.accountId
      ) || [];

    // If no recent activity and this is a large transaction
    if (recentActivity.length === 0) {
      // Get older transactions to establish baseline
      const olderTransactions =
        userHistoricalData?.transactions.filter((t) => t.accountId === transaction.accountId) || [];

      if (olderTransactions.length > 0) {
        const amounts = olderTransactions.map((t) => t.amount);
        const mean = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
        return transaction.amount > mean * 2; // Arbitrary "large" threshold
      }
    }

    return false;
  }

  evaluateHighFrequencyActivity(context: RiskAssessmentContext): boolean {
    const { userHistoricalData, transaction } = context;
    if (!userHistoricalData?.transactions.length) return false;

    const transactionTimestamp = getTransactionDate(context.transaction);
    const thirtyDaysAgo = new Date(transactionTimestamp);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentTransactions = userHistoricalData.transactions.filter((t) => {
      const txDate = getTransactionDate(t);
      return (
        txDate >= thirtyDaysAgo && txDate < transactionTimestamp && t.amount > 0 && t.accountId == transaction.accountId
      );
    });

    if (recentTransactions.length === 0) return false;

    const dailyCounts = new Map<string, number>();
    recentTransactions.forEach((t) => {
      const dayKey = getTransactionDate(t).toISOString().split('T')[0]; // YYYY-MM-DD format
      dailyCounts.set(dayKey, (dailyCounts.get(dayKey) || 0) + 1);
    });

    const counts = Array.from(dailyCounts.values());
    if (counts.length === 0) return false;

    const mean = counts.reduce((sum, count) => sum + count, 0) / counts.length;
    const variance = counts.reduce((sum, count) => sum + Math.pow(count - mean, 2), 0) / counts.length;
    const stdDev = Math.sqrt(variance);

    const currentDayKey = transactionTimestamp.toISOString().split('T')[0];
    const currentDayCount = (dailyCounts.get(currentDayKey) || 0) + 1; // Include current transaction

    return currentDayCount > mean + 3 * stdDev;
  }

  evaluateGeographicAnomaly(context: RiskAssessmentContext): boolean {
    const { transaction } = context;

    if (!transaction.location || typeof transaction.location !== 'object') return false;

    // TODO: Implement this

    const transactionLocationState = (transaction.location as JsonObject).region;
    if (!transactionLocationState) return false;
    const userState = 'CA';
    const travelMode = false;

    // travel mode is enabled and transaction location is outside of user's state then it is not an anomaly
    if (travelMode) return true;
    return transactionLocationState !== userState;
  }

  evaluateMultipleOverdrafts(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    const transactionTimestamp = getTransactionDate(context.transaction);
    const threeMonthsAgo = new Date(transactionTimestamp);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const overdraftTransactions =
      userHistoricalData?.transactions.filter(
        (t) =>
          getTransactionDate(t) >= threeMonthsAgo &&
          getTransactionDate(t) < transactionTimestamp &&
          isOverdraftTransaction(t)
      ) || [];

    const currentIsOverdraft = isOverdraftTransaction(transaction);
    const totalOverdrafts = overdraftTransactions.length + (currentIsOverdraft ? 1 : 0);

    return totalOverdrafts >= 5;
  }

  evaluateLargeCashWithdrawal(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    // Check if this is a cash withdrawal
    if (!isCashWithdrawal(transaction)) return false;

    if (!userHistoricalData?.transactions.length) return false;

    // Get 6-month history of cash withdrawals
    const transactionTimestamp = getTransactionDate(context.transaction);
    const sixMonthsAgo = new Date(transactionTimestamp);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const cashWithdrawals = userHistoricalData.transactions.filter(
      (t) =>
        getTransactionDate(t) >= sixMonthsAgo && getTransactionDate(t) < transactionTimestamp && isCashWithdrawal(t)
    );

    if (cashWithdrawals.length === 0) return false;

    // PART 1: Check for LARGE cash withdrawal (single amount > 2 STD from 6-month average)
    const amounts = cashWithdrawals.map((t) => t.amount);
    const mean = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
    const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);

    const isLargeCashWithdrawal = transaction.amount > mean + 2 * stdDev;

    // PART 2: Check for FREQUENT cash withdrawals (count in current month > 2 STD from 6-month average)
    const transactionMonth = new Date(transactionTimestamp);
    transactionMonth.setDate(1); // First day of transaction's month

    const currentMonthWithdrawals = userHistoricalData.transactions.filter(
      (t) =>
        getTransactionDate(t) >= transactionMonth && getTransactionDate(t) < transactionTimestamp && isCashWithdrawal(t)
    );

    // Calculate monthly withdrawal counts for the past 6 months
    const monthlyWithdrawalCounts = new Map<string, number>();
    cashWithdrawals.forEach((t) => {
      const monthKey = `${t.date.getFullYear()}-${t.date.getMonth()}`;
      monthlyWithdrawalCounts.set(monthKey, (monthlyWithdrawalCounts.get(monthKey) || 0) + 1);
    });

    const counts = Array.from(monthlyWithdrawalCounts.values());
    let isFrequentCashWithdrawals = false;

    if (counts.length > 0) {
      const countMean = counts.reduce((sum, count) => sum + count, 0) / counts.length;
      const countVariance = counts.reduce((sum, count) => sum + Math.pow(count - countMean, 2), 0) / counts.length;
      const countStdDev = Math.sqrt(countVariance);

      const currentMonthCount = currentMonthWithdrawals.length + 1;
      isFrequentCashWithdrawals = currentMonthCount > countMean + 2 * countStdDev;
    }

    return isLargeCashWithdrawal || isFrequentCashWithdrawals;
  }

  evaluateLargeEwalletPayment(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    // Check if this is an e-wallet transaction
    if (!isEwalletTransaction(transaction)) return false;

    if (!userHistoricalData?.transactions.length) return false;

    // Get 6-month history of e-wallet payments
    const transactionTimestamp = getTransactionDate(context.transaction);
    const sixMonthsAgo = new Date(transactionTimestamp);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const ewalletPayments = userHistoricalData.transactions.filter(
      (t) =>
        getTransactionDate(t) >= sixMonthsAgo && getTransactionDate(t) < transactionTimestamp && isEwalletTransaction(t)
    );

    if (ewalletPayments.length === 0) return false;

    // PART 1: Check for LARGE e-wallet payment (single amount > 2 STD from 6-month average)
    const amounts = ewalletPayments.map((t) => t.amount);
    const mean = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
    const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);

    const isLargeEwalletPayment = transaction.amount > mean + 2 * stdDev;

    // PART 2: Check for FREQUENT e-wallet payments (count in current month > 2 STD from 6-month average)
    const transactionMonth = new Date(transactionTimestamp);
    transactionMonth.setDate(1); // First day of transaction's month

    const currentMonthEwalletPayments = userHistoricalData.transactions.filter(
      (t) =>
        getTransactionDate(t) >= transactionMonth &&
        getTransactionDate(t) < transactionTimestamp &&
        isEwalletTransaction(t)
    );

    // Calculate monthly e-wallet payment counts for the past 6 months
    const monthlyEwalletCounts = new Map<string, number>();
    ewalletPayments.forEach((t) => {
      const monthKey = `${t.date.getFullYear()}-${t.date.getMonth()}`;
      monthlyEwalletCounts.set(monthKey, (monthlyEwalletCounts.get(monthKey) || 0) + 1);
    });

    const counts = Array.from(monthlyEwalletCounts.values());
    let isFrequentEwalletPayments = false;

    if (counts.length > 0) {
      const countMean = counts.reduce((sum, count) => sum + count, 0) / counts.length;
      const countVariance = counts.reduce((sum, count) => sum + Math.pow(count - countMean, 2), 0) / counts.length;
      const countStdDev = Math.sqrt(countVariance);

      const currentMonthCount = currentMonthEwalletPayments.length + 1;
      isFrequentEwalletPayments = currentMonthCount > countMean + 2 * countStdDev;
    }

    // Rule 24 triggers if EITHER condition is met (large OR frequent)
    return isLargeEwalletPayment || isFrequentEwalletPayments;
  }

  async evaluateRetirementWithdrawal(context: RiskAssessmentContext): Promise<boolean> {
    const { transaction } = context;
    const account = await this.prisma.account.findUnique({
      where: { id: transaction.accountId },
    });
    return account?.type === AccountType.INVESTMENT_PRETAX && transaction.amount > 0;
  }

  evaluateUncategorizedTransaction(context: RiskAssessmentContext): boolean {
    const { transaction } = context;
    return !transaction.category || transaction.category.trim() === '';
  }

  evaluateInternationalWireTransfer(context: RiskAssessmentContext): boolean {
    const { transaction } = context;

    if (!transaction.location || typeof transaction.location !== 'object') return false;

    const userLocationCountry = 'US';
    const transactionLocationCountry = (transaction.location as JsonObject).country;
    if (!transactionLocationCountry) return false;
    return userLocationCountry !== transactionLocationCountry;
  }
}
