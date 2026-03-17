import { AccountSubtype, AccountType } from '@repo/db';
import { FullAccount } from '../services/account-health.service';
import { RiskAssessmentContext } from '../services/risk-assessment.service';
import {
  isFeeTransaction,
  isOverdraftTransaction,
  getTransactionDate,
  isDiscretionaryTransaction,
} from './detection.utils';
import { Injectable } from '@nestjs/common';
import { subMonths } from 'date-fns';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MediumRiskHelper {
  constructor(private readonly prisma: PrismaService) {}

  // Account Rules
  evaluateNearMinimumBalance(account: FullAccount): boolean {
    if (
      account.type === AccountType.BANK &&
      account.bankAccount &&
      account.bankAccount.minimumBalance != null &&
      account.bankAccount.currentBalance != null
    ) {
      const { minimumBalance, currentBalance } = account.bankAccount;

      return currentBalance >= minimumBalance && currentBalance < minimumBalance * 1.2;
    }

    return false;
  }

  evaluateHighInterestRate(account: FullAccount): boolean {
    if (account.type === AccountType.LIABILITY && account.liabilityAccount) {
      const effectiveAPR = Math.max(
        account.liabilityAccount.purchaseAPR || 0,
        account.liabilityAccount.cashAdvanceAPR || 0
      );
      if (effectiveAPR >= 30) {
        return true;
      }
    }
    return false;
  }

  evaluateLowInterestRateForSavingsAccount(account: FullAccount): boolean {
    if (account.type === AccountType.BANK && account.subtype === AccountSubtype.SAVINGS && account.bankAccount) {
      if (account.bankAccount.interestRate && account.bankAccount.interestRate < 0.5) {
        return true;
      }
    }
    return false;
  }

  evaluateLowInterestRateForCD(account: FullAccount): boolean {
    if (account.type === AccountType.BANK && account.subtype === AccountSubtype.CD && account.bankAccount) {
      if (account.bankAccount.interestRate && account.bankAccount.interestRate < 2) {
        return true;
      }
    }
    return false;
  }

  async evaluateMinimumPaymentsOnly(account: FullAccount): Promise<boolean> {
    if (account.type !== AccountType.LIABILITY || !account.liabilityAccount?.monthlyPayment) {
      return false;
    }

    const minimumPayment = account.liabilityAccount.monthlyPayment;
    const tolerance = minimumPayment * 0.05;

    const transactions = await this.prisma.transaction.findMany({
      where: {
        accountId: account.id,
        date: {
          gte: subMonths(new Date(), 3),
        },
        amount: {
          gt: 0, // payments (money going out)
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    const paymentsByMonth = new Map<string, number>();

    for (const tx of transactions) {
      const monthKey = `${tx.date.getFullYear()}-${tx.date.getMonth()}`;
      paymentsByMonth.set(monthKey, (paymentsByMonth.get(monthKey) ?? 0) + Math.abs(tx.amount));
    }

    let matchedMonths = 0;

    for (let i = 0; i < 3; i++) {
      const d = subMonths(new Date(), i);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const paidAmount = paymentsByMonth.get(key);

      if (paidAmount !== undefined && Math.abs(paidAmount - minimumPayment) <= tolerance) {
        matchedMonths++;
      } else {
        break;
      }
    }

    return matchedMonths >= 3;
  }

  async evaluateNegativeMonthlyCashflow(account: FullAccount): Promise<boolean> {
    if (account.type !== AccountType.BANK || !account.bankAccount) {
      return false;
    }

    const transactions = await this.prisma.transaction.findMany({
      where: {
        accountId: account.id,
        date: {
          gte: subMonths(new Date(), 3),
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    const monthlyFlow = new Map<string, { inflow: number; outflow: number }>();

    for (const tx of transactions) {
      const monthKey = `${tx.date.getFullYear()}-${tx.date.getMonth()}`;

      if (!monthlyFlow.has(monthKey)) {
        monthlyFlow.set(monthKey, { inflow: 0, outflow: 0 });
      }

      const entry = monthlyFlow.get(monthKey)!;

      if (tx.amount > 0) {
        entry.inflow += tx.amount;
      } else if (tx.amount < 0) {
        entry.outflow += Math.abs(tx.amount);
      }
    }

    for (let i = 0; i < 3; i++) {
      const d = subMonths(new Date(), i);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const flow = monthlyFlow.get(key);

      if (!flow) {
        return false;
      }

      if (flow.outflow <= flow.inflow) {
        return false;
      }
    }

    return true;
  }

  async evaluateInsufficientEmergencyFund(account: FullAccount): Promise<boolean> {
    const totalBalance = account?.bankAccount?.currentBalance || 0;

    const monthlyExpenses = await this.prisma.transaction.findMany({
      where: {
        accountId: account.id,
        date: {
          gte: subMonths(new Date(), 3),
        },
        amount: {
          gt: 0,
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    const avgMonthlyExpenses = monthlyExpenses.reduce((sum, tx) => sum + tx.amount, 0) / monthlyExpenses.length;

    return totalBalance < 3 * avgMonthlyExpenses;
  }

  async evaluateHighDebtLevel(account: FullAccount): Promise<boolean> {
    const userId = account.userId;
    const accounts = await this.prisma.account.findMany({
      where: {
        userId: userId,
      },
      include: {
        bankAccount: true,
        investmentAccount: true,
        investmentPreTaxAccount: true,
        realEstateAccount: true,
        lifeInsuranceAccount: true,
        liabilityAccount: true,
      },
    });
    let totalAssets = 0;
    let totalLiabilities = 0;

    for (const account of accounts) {
      switch (account.type) {
        case AccountType.BANK:
          if (account.bankAccount?.currentBalance !== undefined) {
            totalAssets += Math.max(account.bankAccount.currentBalance, 0);
          }
          break;

        case AccountType.INVESTMENT:
          if (account.investmentAccount?.currentBalance !== undefined) {
            totalAssets += account.investmentAccount.currentBalance;
          }
          break;

        case AccountType.INVESTMENT_PRETAX:
          if (account.investmentPreTaxAccount?.currentBalance !== undefined) {
            totalAssets += account.investmentPreTaxAccount.currentBalance;
          }
          break;

        case AccountType.REAL_ESTATE:
          if (account.realEstateAccount?.currentValue !== undefined) {
            totalAssets +=
              (account.realEstateAccount.currentValue || 0) + (account.realEstateAccount.purchasePrice || 0);
          }
          break;

        case AccountType.INSURANCE:
          if (account.lifeInsuranceAccount?.cashValue !== undefined) {
            totalAssets += account.lifeInsuranceAccount.cashValue || 0;
          }
          break;

        case AccountType.LIABILITY:
          if (account.liabilityAccount) {
            const liability = account.liabilityAccount.currentBalance;

            if (liability !== undefined) {
              totalLiabilities += Math.abs(liability);
            }
          }
          break;
      }
    }

    if (totalAssets === 0) {
      return true;
    }

    const debtRatio = totalLiabilities / totalAssets;

    return debtRatio > 0.65;
  }

  async evaluateSpikeInDiscretionarySpending(account: FullAccount): Promise<boolean> {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get current month discretionary spending
    const currentMonthTransactions = await this.prisma.transaction.findMany({
      where: {
        accountId: account.id,
        date: {
          gte: currentMonthStart,
        },
        amount: {
          gt: 0,
        },
      },
    });

    // Get previous month discretionary spending
    const previousMonthTransactions = await this.prisma.transaction.findMany({
      where: {
        accountId: account.id,
        date: {
          gte: previousMonthStart,
          lte: previousMonthEnd,
        },
        amount: {
          gt: 0,
        },
      },
    });

    const currentMonthDiscretionary = currentMonthTransactions
      .filter(isDiscretionaryTransaction)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

    const previousMonthDiscretionary = previousMonthTransactions
      .filter(isDiscretionaryTransaction)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

    if (previousMonthDiscretionary === 0 || previousMonthDiscretionary < 100) {
      return false;
    }

    const percentageIncrease =
      ((currentMonthDiscretionary - previousMonthDiscretionary) / previousMonthDiscretionary) * 100;

    return percentageIncrease > 30;
  }

  // Transaction Rules
  evaluateMerchantPaymentAnomaly(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.merchantName || !userHistoricalData?.merchantStats.length) return false;

    const merchantStat = userHistoricalData.merchantStats.find(
      (stat) => stat.merchantName === transaction.merchantName
    );

    if (!merchantStat || merchantStat.count < 3) return false; // Need minimum history

    return (
      transaction.merchantName === merchantStat.merchantName &&
      transaction.amount > merchantStat.mean + 2 * merchantStat.stdDev
    );
  }

  evaluateCategoryPaymentAnomaly(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.category || !userHistoricalData?.categoryStats.length) return false;

    const categoryStat = userHistoricalData.categoryStats.find((stat) => stat.category === transaction.category);

    if (!categoryStat || categoryStat.count < 3) return false; // Need minimum history

    return transaction.amount > categoryStat.mean + 2.5 * categoryStat.stdDev;
  }

  evaluateCategoryPatternDeviation(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.category || !userHistoricalData?.categoryStats.length) return false;

    // Get 6-month category statistics
    const categoryStat = userHistoricalData.categoryStats.find((stat) => stat.category === transaction.category);

    if (!categoryStat || categoryStat.count < 5) return false; // Need minimum history

    const amount = transaction.amount;
    const deviationFromMean = Math.abs(amount - categoryStat.mean);

    return deviationFromMean > 2 * categoryStat.stdDev;
  }

  evaluateUnusualTransactionTime(context: RiskAssessmentContext): boolean {
    const { transaction } = context;
    const hour = transaction.datetime?.getHours();
    if (!hour) return false;
    return hour < 8 || hour > 22;
  }

  evaluateNewCategoryExpenditure(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    if (!transaction.category) return false;

    // Check if user has 3+ months of transaction history
    const transactionTimestamp = getTransactionDate(context.transaction);
    const threeMonthsAgo = new Date(transactionTimestamp);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const oldTransactions =
      userHistoricalData?.transactions.filter((t) => getTransactionDate(t) < threeMonthsAgo) || [];
    if (oldTransactions.length === 0) return false; // Not enough history

    // Check if this category is new and amount > $50
    const hasSeenCategory = userHistoricalData?.transactions.some(
      (t) => t.category && t.category === transaction.category
    );

    return !hasSeenCategory && transaction.amount > 50;
  }

  evaluateExcessiveFees(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    // Check quarterly fees (3 months)
    const transactionTimestamp = getTransactionDate(context.transaction);
    const threeMonthsAgo = new Date(transactionTimestamp);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const quarterlyFees =
      userHistoricalData?.transactions
        .filter(
          (t) =>
            getTransactionDate(t) >= threeMonthsAgo &&
            getTransactionDate(t) < transactionTimestamp &&
            isFeeTransaction(t)
        )
        .reduce((sum, t) => sum + t.amount, 0) || 0;

    // Check 6-month fees
    const sixMonthsAgo = new Date(transactionTimestamp);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const sixMonthFees =
      userHistoricalData?.transactions
        .filter(
          (t) =>
            getTransactionDate(t) >= sixMonthsAgo && getTransactionDate(t) < transactionTimestamp && isFeeTransaction(t)
        )
        .reduce((sum, t) => sum + t.amount, 0) || 0;

    // Include current transaction if it's a fee
    const currentFee = isFeeTransaction(transaction) ? transaction.amount : 0;

    return quarterlyFees + currentFee > 100 || sixMonthFees + currentFee > 150;
  }

  evaluateMonthlyOverdraft(context: RiskAssessmentContext): boolean {
    const { transaction, userHistoricalData } = context;

    const transactionTimestamp = getTransactionDate(context.transaction);
    const currentMonth = new Date(transactionTimestamp);
    currentMonth.setDate(1);

    const monthlyOverdrafts =
      userHistoricalData?.transactions.filter(
        (t) =>
          getTransactionDate(t) >= currentMonth &&
          getTransactionDate(t) < transactionTimestamp &&
          isOverdraftTransaction(t)
      ) || [];

    const currentIsOverdraft = isOverdraftTransaction(transaction);
    const totalOverdrafts = monthlyOverdrafts.length + (currentIsOverdraft ? 1 : 0);

    return totalOverdrafts > 1;
  }

  evaluateGamblingTransaction(context: RiskAssessmentContext): boolean {
    const { transaction } = context;
    const text = `${transaction.description || ''} ${transaction.merchantName || ''}`.toLowerCase();
    // Check for gambling MCC codes or keywords in merchant name/description
    const gamblingKeywords = ['casino', 'poker', 'lottery', 'betting', 'wager', 'gamble'];

    return gamblingKeywords.some((k) => text.includes(k));
  }
}
