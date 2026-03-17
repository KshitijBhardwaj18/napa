import { Injectable } from '@nestjs/common';
import { RiskAssessmentContext } from '../services/risk-assessment.service';
import { getTransactionDate } from './detection.utils';
import { FullAccount } from '../services/account-health.service';
import { AccountType } from '@repo/db';
import { differenceInCalendarDays, startOfDay, subMonths } from 'date-fns';
import { PrismaService } from 'src/prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class LowRiskHelper {
  constructor(private readonly prisma: PrismaService) {}

  // Account Rules
  @Cron(CronExpression.EVERY_DAY_AT_1AM, {
    timeZone: 'America/New_York',
    name: 'evaluateCreditCardPaymentDueInLessThan3Days',
  })
  async evaluateCreditCardPaymentDueInLessThan3Days(account: FullAccount): Promise<boolean> {
    if (account.type !== AccountType.LIABILITY || !account.liabilityAccount?.nextPaymentDueDate) {
      return false;
    }

    const dueDate = startOfDay(new Date(account.liabilityAccount.nextPaymentDueDate));
    const today = startOfDay(new Date());

    const daysUntilDue = differenceInCalendarDays(dueDate, today);

    if (daysUntilDue < 0 || daysUntilDue > 3) {
      return false;
    }

    const previousDueDate = subMonths(dueDate, 1);

    const paymentExists = await this.prisma.transaction.findFirst({
      where: {
        accountId: account.id,
        amount: { gt: 0 },
        date: {
          gte: previousDueDate,
          lte: today,
        },
      },
    });

    return !paymentExists;
  }

  // Transaction Rules
  evaluateNewPayeePayment(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.merchantName) return false;

    // Check if user has 3+ months of transaction history
    const transactionTimestamp = getTransactionDate(context.transaction);
    const threeMonthsAgo = new Date(transactionTimestamp);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const oldTransactions =
      userHistoricalData?.transactions.filter((t) => getTransactionDate(t) < threeMonthsAgo) || [];
    if (oldTransactions.length === 0) return false; // Not enough history

    // Check if this merchant is new (never seen before)
    const hasSeenMerchant = userHistoricalData?.transactions.some(
      (t) => t.merchantName && t.merchantName === transaction.merchantName
    );

    return !hasSeenMerchant;
  }

  evaluateSubscriptionIncrease(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.merchantName) return false;

    // Find historical transactions with same merchant that might be subscriptions
    const merchantTransactions =
      userHistoricalData?.transactions.filter((t) => t.merchantName && t.merchantName === transaction.merchantName) ||
      [];

    if (merchantTransactions.length < 2) return false;

    // Look for recurring patterns (same amount, regular intervals)
    const amountFrequency = new Map<number, number>();
    merchantTransactions.forEach((t) => {
      const amount = t.amount;
      amountFrequency.set(amount, (amountFrequency.get(amount) || 0) + 1);
    });

    // Find most common amount (likely subscription amount)
    const sortedAmounts = Array.from(amountFrequency.entries()).sort((a, b) => b[1] - a[1]);

    if (sortedAmounts.length === 0) return false;

    const [mostCommonAmount, frequency] = sortedAmounts[0];

    // If this is likely a subscription (recurring amount) and current amount is >10% higher
    if (frequency >= 2) {
      const currentAmount = transaction.amount;
      const increase = (currentAmount - mostCommonAmount) / mostCommonAmount;
      return increase > 0.1; // 10% increase
    }

    return false;
  }

  evaluateNewSubscriptionDetection(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.merchantName || !userHistoricalData?.transactions.length) return false;

    // Get all transactions from this merchant (including current one)
    const merchantTransactions = userHistoricalData.transactions.filter(
      (t) => t?.merchantName === transaction.merchantName
    );

    // Add current transaction to the analysis
    const allMerchantTransactions = [...merchantTransactions, transaction];

    // If we only have 1 transaction (just the current one), it's not recurring yet
    if (allMerchantTransactions.length < 2) return false;

    // Group by amount to find recurring charges
    const amountGroups = new Map<number, number>();
    allMerchantTransactions.forEach((t) => {
      const roundedAmount = Math.round(t.amount * 100) / 100; // Round to nearest cent
      amountGroups.set(roundedAmount, (amountGroups.get(roundedAmount) || 0) + 1);
    });

    // Check if current transaction amount appears at least twice (indicating recurring)
    const currentAmount = Math.round(transaction.amount * 100) / 100;
    const currentAmountCount = amountGroups.get(currentAmount) || 0;

    return currentAmountCount === 2;
  }
}
