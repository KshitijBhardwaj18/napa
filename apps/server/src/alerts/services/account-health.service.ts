import { Injectable, Logger } from '@nestjs/common';
import {
  RiskLevel,
  Account,
  InvestmentPreTaxAccount,
  LiabilityAccount,
  LifeInsuranceAccount,
  RealEstateAccount,
  InvestmentAccount,
  BankAccount,
  PlaidAccount,
} from '@repo/db';
import { HighRiskHelper } from '../helpers/high-risk.helper';
import { MediumRiskHelper } from '../helpers/medium-risk.helper';
import { LowRiskHelper } from '../helpers/low-risk.helper';
import { PrismaService } from 'src/prisma/prisma.service';

export interface AccountHealthRule {
  name: string;
  title: string;
  description: string;
  riskLevel: RiskLevel;
  isAppLevel?: boolean;
  evaluate: (updatedAccount: FullAccount, previousAccount?: FullAccount) => Promise<boolean>;
}
export type FullAccount = Account & {
  plaidAccount?: PlaidAccount | null;
  bankAccount?: BankAccount | null;
  investmentAccount?: InvestmentAccount | null;
  investmentPreTaxAccount?: InvestmentPreTaxAccount | null;
  liabilityAccount?: LiabilityAccount | null;
  lifeInsuranceAccount?: LifeInsuranceAccount | null;
  realEstateAccount?: RealEstateAccount | null;
};
export interface AccountHealthResult {
  riskLevel: RiskLevel;
  title?: string;
  description?: string;
  isAppLevel?: boolean;
}

const RISK_PRIORITY: Record<RiskLevel, number> = {
  [RiskLevel.NONE]: 0,
  [RiskLevel.LOW]: 1,
  [RiskLevel.MEDIUM]: 2,
  [RiskLevel.HIGH]: 3,
  [RiskLevel.CRITICAL]: 4,
};

@Injectable()
export class AccountHealthService {
  private readonly logger = new Logger(AccountHealthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly highRiskHelper: HighRiskHelper,
    private readonly mediumRiskHelper: MediumRiskHelper,
    private readonly lowRiskHelper: LowRiskHelper
  ) {}

  /**
   * Assess account health using optimized rule evaluation
   * Rules are ordered by execution cost (cheap first) and risk level (high first)
   */
  async assessAccountHealth(
    updatedAccount: FullAccount,
    previousAccount?: FullAccount
  ): Promise<AccountHealthResult[]> {
    const startTime = Date.now();
    const fallbackResult: AccountHealthResult[] = [{ riskLevel: RiskLevel.NONE }];
    let highestRiskLevel: RiskLevel = RiskLevel.NONE;
    const results: AccountHealthResult[] = [];

    try {
      // Define rules in order of priority (HIGH -> MEDIUM -> LOW) and cost (cheap first within each level)
      const riskRules = this.buildAccountHealthRules();

      // Evaluate rules with early termination optimization
      for (const rule of riskRules) {
        try {
          const isRuleMatched = await rule.evaluate(updatedAccount, previousAccount);
          if (isRuleMatched) {
            this.logger.log(`Account ${updatedAccount.id} flagged as ${rule.riskLevel} health by rule: ${rule.name}`);
            results.push({
              riskLevel: rule.riskLevel,
              title: rule.title,
              description: rule.description,
              isAppLevel: rule.isAppLevel,
            });
            if (RISK_PRIORITY[rule.riskLevel] > RISK_PRIORITY[highestRiskLevel]) {
              highestRiskLevel = rule.riskLevel;
            }
          }
        } catch (error) {
          this.logger.error(`Error evaluating rule ${rule.name} for account ${updatedAccount.id}:`, error);
          console.log(error);
          // Continue with other rules even if one fails
        }
      }

      this.logger.debug(
        `Account health assessment completed for account ${updatedAccount.id} in ${Date.now() - startTime}ms - Result: ${highestRiskLevel}`
      );

      return results.length > 0 ? results : fallbackResult;
    } catch (error) {
      this.logger.error(`Failed to assess account health for account ${updatedAccount.id}:`, error);
      return fallbackResult;
    }
  }

  private buildAccountHealthRules(): AccountHealthRule[] {
    return [
      // HIGH RISK RULES (evaluated first for early termination)
      {
        name: 'below_minimum_balance',
        title: 'Below Minimum Balance',
        description: 'Transfer funds to avoid low-balance fees',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateBelowMinimumBalance.bind(this),
      },
      {
        name: 'credit_card_payment_overdue',
        title: 'Credit card payment overdue',
        description: 'Make a payment now to reduce fees and interest',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateCreditCardPaymentOverdue.bind(this),
      },
      {
        name: 'high_credit_utilization',
        title: 'High credit utilization',
        description: 'Make a payment or pause additional spending',
        riskLevel: RiskLevel.HIGH,
        evaluate: this.highRiskHelper.evaluateHighCreditUtilization.bind(this),
      },

      // MEDIUM RISK RULES
      {
        name: 'near_minimum_balance',
        title: 'Near Minimum Balance',
        description: 'Low balance detected — transfer funds to avoid fees',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateNearMinimumBalance.bind(this),
      },
      {
        name: 'high_interest_rate',
        title: 'High interest rate',
        description: 'Consider switching to a lower-APR card or loan',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateHighInterestRate.bind(this),
      },
      {
        name: 'low_interest_rate',
        title: 'Low interest rate',
        description: 'Consider a higher-interest savings account or CD',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateLowInterestRateForSavingsAccount.bind(this),
      },
      {
        name: 'low_interest_rate',
        title: 'Low interest rate',
        description: 'Consider moving funds to a higher-interest CD',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateLowInterestRateForCD.bind(this),
      },
      {
        name: 'minimum_payments_only',
        title: 'Minimum payments only',
        description: 'Pay more than the minimum to reduce interest',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateMinimumPaymentsOnly.bind(this),
      },
      {
        name: 'negative_monthly_cashflow',
        title: 'Negative monthly cashflow',
        description: 'Reduce or delay non-essential expenses',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateNegativeMonthlyCashflow.bind(this),
      },
      {
        name: 'insufficient_emergency_fund',
        title: 'Insufficient emergency fund',
        description:
          'Sum of savings + CDs + checking accounts balances (i.e. all liquid assets) < 3 × average monthly expenses',
        riskLevel: RiskLevel.MEDIUM,
        isAppLevel: true,
        evaluate: this.mediumRiskHelper.evaluateInsufficientEmergencyFund.bind(this),
      },
      {
        name: 'high_debt_level',
        title: 'High debt level',
        description: 'Consider paying down debt to lower financial risk',
        riskLevel: RiskLevel.MEDIUM,
        isAppLevel: true,
        evaluate: this.mediumRiskHelper.evaluateHighDebtLevel.bind(this),
      },
      {
        name: 'spike_in_discretionary_spending',
        title: 'Spike in discretionary spending',
        description: 'Review and reduce discretionary spending',
        riskLevel: RiskLevel.MEDIUM,
        evaluate: this.mediumRiskHelper.evaluateSpikeInDiscretionarySpending.bind(this),
      },

      // LOW RISK RULES
      {
        name: 'credit_card_payment_due_in_less_than_3_days',
        title: 'Credit card payment due in less than 3 days',
        description: 'Ensure sufficient balance for upcoming auto-pay',
        riskLevel: RiskLevel.LOW,
        evaluate: this.lowRiskHelper.evaluateCreditCardPaymentDueInLessThan3Days.bind(this),
      },
    ];
  }
}
