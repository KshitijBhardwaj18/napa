import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Transaction, RiskLevel, Account } from '@repo/db';
import { HighRiskHelper } from '../helpers/high-risk.helper';
import { MediumRiskHelper } from '../helpers/medium-risk.helper';
import { LowRiskHelper } from '../helpers/low-risk.helper';
import { getTransactionDate } from '../helpers/detection.utils';

export interface RiskAssessmentContext {
  transaction: Transaction;
  userHistoricalData?: {
    transactions: (Transaction & { account: Account })[];
    monthlyStats: MonthlyTransactionStats[];
    categoryStats: CategoryStats[];
    merchantStats: MerchantStats[];
  };
}

export interface MonthlyTransactionStats {
  month: string;
  totalAmount: number;
  transactionCount: number;
  averageAmount: number;
}

export interface CategoryStats {
  category: string;
  mean: number;
  stdDev: number;
  count: number;
  firstSeenDate: Date;
}

export interface MerchantStats {
  merchantName: string;
  mean: number;
  stdDev: number;
  count: number;
  lastTransactionDate: Date;
  monthlyCount: number;
}

export interface RiskRule {
  name: string;
  title: string;
  description: string;
  riskLevel: RiskLevel;
  evaluate: (context: RiskAssessmentContext) => Promise<boolean>;
}

export interface RiskAssessmentResult {
  riskLevel: RiskLevel;
  title?: string;
  description?: string;
}

const RISK_PRIORITY: Record<RiskLevel, number> = {
  [RiskLevel.NONE]: 0,
  [RiskLevel.LOW]: 1,
  [RiskLevel.MEDIUM]: 2,
  [RiskLevel.HIGH]: 3,
  [RiskLevel.CRITICAL]: 4,
};

@Injectable()
export class TransactionRiskAssessmentService {
  private readonly logger = new Logger(TransactionRiskAssessmentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly highRiskHelper: HighRiskHelper,
    private readonly mediumRiskHelper: MediumRiskHelper,
    private readonly lowRiskHelper: LowRiskHelper
  ) {}

  /**
   * Assess transaction risk level using optimized rule evaluation
   * Rules are ordered by execution cost (cheap first) and risk level (high first)
   */
  async assessTransactionRisk(transaction: Transaction): Promise<RiskAssessmentResult[]> {
    const startTime = Date.now();
    const fallbackResult: RiskAssessmentResult[] = [{ riskLevel: RiskLevel.NONE }];
    let highestRiskLevel: RiskLevel = RiskLevel.NONE;
    if (transaction.amount <= 0) {
      this.logger.log(`Transaction ${transaction.id} is a credit transaction, skipping risk assessment`);
      return fallbackResult;
    }
    const results: RiskAssessmentResult[] = [];

    try {
      // Get historical data once for all rules that need it
      const context = await this.buildRiskAssessmentContext(transaction);

      // Define rules in order of priority (HIGH -> MEDIUM -> LOW) and cost (cheap first within each level)
      const riskRules = this.buildRiskRules();

      // Evaluate rules with early termination optimization
      for (const rule of riskRules) {
        try {
          const isRuleMatched = await rule.evaluate(context);
          if (isRuleMatched) {
            this.logger.log(`Transaction ${transaction.id} flagged as ${rule.riskLevel} risk by rule: ${rule.name}`);
            results.push({
              riskLevel: rule.riskLevel,
              title: rule.title,
              description: rule.description,
            });
            if (RISK_PRIORITY[rule.riskLevel] > RISK_PRIORITY[highestRiskLevel]) {
              highestRiskLevel = rule.riskLevel;
            }
          }
        } catch (error) {
          this.logger.error(`Error evaluating rule ${rule.name} for transaction ${transaction.id}:`, error);
          // Continue with other rules even if one fails
        }
      }

      this.logger.debug(
        `Risk assessment completed for transaction ${transaction.id} in ${Date.now() - startTime}ms - Result: ${highestRiskLevel}`
      );

      return results.length > 0 ? results : fallbackResult;
    } catch (error) {
      this.logger.error(`Failed to assess risk for transaction ${transaction.id}:`, error);
      return fallbackResult;
    }
  }

  private async buildRiskAssessmentContext(transaction: Transaction): Promise<RiskAssessmentContext> {
    const transactionTimestamp = getTransactionDate(transaction);
    const sixMonthsAgo = new Date(transactionTimestamp);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const historicalTransactions = await this.prisma.transaction.findMany({
      where: {
        userId: transaction.userId,
        amount: {
          gt: 0,
        },
        OR: [
          {
            date: {
              gte: sixMonthsAgo,
              lt: transactionTimestamp,
            },
          },
          {
            datetime: {
              gte: sixMonthsAgo,
              lt: transactionTimestamp,
            },
          },
        ],
        id: {
          not: transaction.id,
        },
      },
      include: {
        account: true,
      },
      orderBy: {
        date: 'desc',
      },
    });

    // Pre-compute statistical data for efficiency
    const monthlyStats = this.calculateMonthlyStats(historicalTransactions);
    const categoryStats = this.calculateCategoryStats(historicalTransactions);
    const merchantStats = this.calculateMerchantStats(historicalTransactions, transaction);

    return {
      transaction,
      userHistoricalData: {
        transactions: historicalTransactions,
        monthlyStats,
        categoryStats,
        merchantStats,
      },
    };
  }

  private buildRiskRules(): RiskRule[] {
    return [
      // HIGH RISK RULES (evaluated first for early termination)
      {
        name: 'large_debit_transaction',
        title: 'Large Payment',
        description: 'Unusually high payment amount',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateLargeDebitTransaction.bind(this),
      },
      {
        name: 'high_frequency_merchant_payments',
        title: 'Repeated Payments Detected',
        description: 'Unusually high frequency of payments',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateHighFrequencyMerchantPayments.bind(this),
      },
      {
        name: 'multiple_wire_transfers',
        title: 'Repeated Transfers to Same Account',
        description: 'Multiple transfers/payments to the same account',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateMultipleWireTransferToSameAccount.bind(this),
      },
      {
        name: 'duplicate_merchant_payment',
        title: 'Potential Duplicate Payment',
        description: 'Multiple identical payments to same recipient',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateDuplicateMerchantPayment.bind(this),
      },
      {
        name: 'activity_after_inactivity',
        title: 'Dormant Account Activity',
        description: 'Sudden transaction activity in an account that has had no activity for a long period',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateActivityAfterInactivity.bind(this),
      },
      {
        name: 'high_frequency_activity',
        title: 'Unusually High Activity',
        description: 'Unusual frequency of charges',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateHighFrequencyActivity.bind(this),
      },
      {
        name: 'geographic_anomaly',
        title: 'Transaction Outside Your Area',
        description: 'This charge occurred outside your usual location while travel mode is off',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateGeographicAnomaly.bind(this),
      },
      {
        name: 'international_wire_transfer',
        title: 'International Transfer',
        description: 'A wire transfer was sent from your account to another country',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateInternationalWireTransfer.bind(this),
      },
      // Not under transaction risk assessment yet
      //   {
      //     name: 'multiple_missed_payments',
      //     description: 'Rule 18: 3 or more missed payments in 3 months',
      //     riskLevel: RiskLevel.HIGH,
      //     evaluate: this.highRiskHelper.evaluateMultipleMissedPayments.bind(this),
      //   },
      {
        name: 'multiple_overdrafts',
        title: 'Repeated Overdrafts This Quarter',
        description: 'You had 5 or more overdrafts this quarter',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateMultipleOverdrafts.bind(this),
      },
      {
        name: 'large_cash_withdrawal_deviation',
        title: 'Unusual Cash Withdrawal Activity',
        description: 'Cash withdrawals exceed your usual pattern',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateLargeCashWithdrawal.bind(this),
      },
      {
        name: 'large_ewallet_payment_deviation',
        title: 'Unusual E-Wallet Activity',
        description: 'Your e-wallet payments exceed your usual pattern',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateLargeEwalletPayment.bind(this),
      },
      {
        name: 'retirement_account_withdrawal',
        title: 'Retirement Account Withdrawal',
        description: 'A withdrawal has been made from your pre-tax retirement account',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateRetirementWithdrawal.bind(this),
      },
      {
        name: 'uncategorized_transaction',
        title: 'Uncategorized Transaction',
        description: 'This transaction could not be automatically categorized',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateUncategorizedTransaction.bind(this),
      },

      // MEDIUM RISK RULES
      {
        name: 'merchant_payment_anomaly',
        title: 'Unusually High Merchant Spending',
        description: 'Unusually high payment amount for this merchant',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateMerchantPaymentAnomaly.bind(this),
      },
      {
        name: 'category_payment_anomaly',
        title: 'Unusually High Category Spending',
        description: 'Unusually high payment amount for this category',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateCategoryPaymentAnomaly.bind(this),
      },
      {
        name: 'category_pattern_deviation',
        title: 'Unusual Amount for This Category',
        description: 'Transaction amount not typical for the spend category',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateCategoryPatternDeviation.bind(this),
      },
      {
        name: 'unusual_transaction_time',
        title: 'Unusual Transaction Time',
        description: 'Transaction occurred at an unusual time of day',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateUnusualTransactionTime.bind(this),
      },
      {
        name: 'new_category_expenditure',
        title: 'New Category Spending Detected',
        description: 'This transaction is your first in this category and over $50',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateNewCategoryExpenditure.bind(this),
      },
      {
        name: 'excessive_fees',
        title: 'High Fees Incurred',
        description:
          'Your account has incurred over $100 in late or low-balance fees this quarter (or over $150 in the past 6 months)',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateExcessiveFees.bind(this),
      },
      {
        name: 'monthly_overdraft',
        title: 'Repeated Overdrafts This Month',
        description: 'You had more than 1 overdraft this month',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateMonthlyOverdraft.bind(this),
      },
      {
        name: 'gambling_transaction',
        title: 'Gambling Transaction Detected',
        description: 'This charge was made at a merchant associated with gambling',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateGamblingTransaction.bind(this),
      },

      // LOW RISK RULES
      {
        name: 'new_payee_payment',
        title: 'New Recipient',
        description: 'You made a payment to a new recipient',
        riskLevel: RiskLevel.LOW,
        evaluate: this.lowRiskHelper.evaluateNewPayeePayment.bind(this),
      },
      {
        name: 'new_subscription_detection',
        title: 'New Subscription',
        description: 'You have a recurring charge to a new merchant',
        riskLevel: RiskLevel.LOW,
        evaluate: this.lowRiskHelper.evaluateNewSubscriptionDetection.bind(this),
      },
      {
        name: 'subscription_increase',
        title: 'Subscription Price Increase',
        description: 'This subscription charge is more than 10% higher than your previous payments',
        riskLevel: RiskLevel.LOW,
        evaluate: this.lowRiskHelper.evaluateSubscriptionIncrease.bind(this),
      },
    ];
  }

  // Statistical helper methods
  private calculateMonthlyStats(transactions: Transaction[]): MonthlyTransactionStats[] {
    const monthlyGroups = new Map<string, Transaction[]>();

    transactions.forEach((transaction) => {
      const monthKey = `${transaction.date.getFullYear()}-${transaction.date.getMonth()}`;
      if (!monthlyGroups.has(monthKey)) {
        monthlyGroups.set(monthKey, []);
      }
      monthlyGroups.get(monthKey)!.push(transaction);
    });

    return Array.from(monthlyGroups.entries()).map(([month, monthTransactions]) => ({
      month,
      totalAmount: monthTransactions.reduce((sum, t) => sum + t.amount, 0),
      transactionCount: monthTransactions.length,
      averageAmount: monthTransactions.reduce((sum, t) => sum + t.amount, 0) / monthTransactions.length,
    }));
  }

  private calculateCategoryStats(transactions: Transaction[]): CategoryStats[] {
    const categoryGroups = new Map<string, Transaction[]>();

    transactions.forEach((transaction) => {
      if (!transaction.category) return;
      if (!categoryGroups.has(transaction.category)) {
        categoryGroups.set(transaction.category, []);
      }
      categoryGroups.get(transaction.category)!.push(transaction);
    });

    return Array.from(categoryGroups.entries()).map(([category, categoryTransactions]) => {
      const amounts = categoryTransactions.map((t) => t.amount);
      const mean = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
      const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - mean, 2), 0) / amounts.length;
      const stdDev = Math.sqrt(variance);
      const firstSeenDate = categoryTransactions.reduce(
        (earliest, t) => (t.date < earliest ? t.date : earliest),
        categoryTransactions[0].date
      );

      return {
        category,
        mean,
        stdDev,
        count: categoryTransactions.length,
        firstSeenDate,
      };
    });
  }

  private calculateMerchantStats(transactions: Transaction[], currentTransaction: Transaction): MerchantStats[] {
    const merchantGroups = new Map<string, Transaction[]>();

    transactions.forEach((transaction) => {
      if (!transaction.merchantName) return;
      if (!merchantGroups.has(transaction.merchantName)) {
        merchantGroups.set(transaction.merchantName, []);
      }
      merchantGroups.get(transaction.merchantName)!.push(transaction);
    });

    return Array.from(merchantGroups.entries()).map(([merchantName, merchantTransactions]) => {
      const amounts = merchantTransactions.map((t) => t.amount);
      const mean = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
      const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - mean, 2), 0) / amounts.length;
      const stdDev = Math.sqrt(variance);
      const lastTransactionDate = merchantTransactions.reduce(
        (latest, t) => (t.date > latest ? t.date : latest),
        merchantTransactions[0].date
      );

      // Calculate monthly transaction count for this merchant
      const transactionTimestamp = getTransactionDate(currentTransaction);
      const thirtyDaysAgo = new Date(transactionTimestamp);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const monthlyCount = merchantTransactions.filter(
        (t) => getTransactionDate(t) >= thirtyDaysAgo && getTransactionDate(t) < transactionTimestamp
      ).length;

      return {
        merchantName,
        mean,
        stdDev,
        count: merchantTransactions.length,
        lastTransactionDate,
        monthlyCount,
      };
    });
  }
}
