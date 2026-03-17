import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountType, AccountSubtype, OwnershipType, PlaidItem, Prisma, Account } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { COMPLETENESS_RULES, CompletenessRule } from '../utils/account-completeness.rules';
@Injectable()
export class HelperService {
  constructor(private readonly prisma: PrismaService) {}

  async upsertPlaidAccountBasedOnType({
    accountId,
    rawPlaidAccount,
    type,
    plaidItem,
  }: {
    accountId: string;
    plaidItem: PlaidItem;
    rawPlaidAccount: any;
    type: AccountType;
  }) {
    if (type === AccountType.BANK) {
      return await this.prisma.bankAccount.upsert({
        where: { accountId },
        update: {
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
        },
        create: {
          accountHolderName: '',
          institutionRoutingNumber: '',
          ownershipType: OwnershipType.INDIVIDUAL,
          accountId,
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
          accountNumber: '',
        },
      });
    } else if (type === AccountType.INVESTMENT) {
      return await this.prisma.investmentAccount.upsert({
        where: { accountId },
        update: {
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
        },
        create: {
          accountHolderName: '',
          ownershipType: OwnershipType.INDIVIDUAL,
          accountId,
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
          accountNumber: '',
        },
      });
    } else if (type === AccountType.INVESTMENT_PRETAX) {
      return await this.prisma.investmentPreTaxAccount.upsert({
        where: { accountId },
        update: {
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
        },
        create: {
          ownershipType: OwnershipType.INDIVIDUAL,
          accountId,
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
          accountNumber: '',
        },
      });
    } else if (type === AccountType.LIABILITY) {
      return await this.prisma.liabilityAccount.upsert({
        where: { accountId },
        update: {
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
        },
        create: {
          ownershipType: OwnershipType.INDIVIDUAL,
          accountId,
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
          currentBalance: rawPlaidAccount.balances.current,
          accountNumber: '',
        },
      });
    } else if (type === AccountType.INSURANCE) {
      return await this.prisma.lifeInsuranceAccount.upsert({
        where: { accountId },
        update: {
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
        },
        create: {
          cashValue: 0,
          coverageAmount: 0,
          monthlyPremium: 0,
          policyNumber: '',
          policyStartDate: new Date(),
          ownershipType: OwnershipType.INDIVIDUAL,
          accountId,
          accountName: rawPlaidAccount.name,
          institutionName: plaidItem.institutionName,
        },
      });
    }
    return;
  }

  getTypeAndSubtypeFromPlaidAccount(account: any): {
    type: AccountType;
    subtype: AccountSubtype;
  } {
    const plaidType = account.type.toLowerCase();
    const plaidSubtype = account.subtype?.toLowerCase() ?? '';

    if (plaidType === 'depository') {
      if (plaidSubtype.includes('checking')) {
        return { type: AccountType.BANK, subtype: AccountSubtype.CHECKING };
      }
      if (plaidSubtype.includes('savings')) {
        return { type: AccountType.BANK, subtype: AccountSubtype.SAVINGS };
      }
      if (plaidSubtype.includes('money')) {
        return { type: AccountType.BANK, subtype: AccountSubtype.MONEY_MARKET };
      }
      if (plaidSubtype.includes('cd')) {
        return { type: AccountType.BANK, subtype: AccountSubtype.CD };
      }

      return { type: AccountType.BANK, subtype: AccountSubtype.CHECKING };
    }

    if (plaidType === 'credit') {
      return { type: AccountType.LIABILITY, subtype: AccountSubtype.CREDIT_CARD };
    }

    if (plaidType === 'loan') {
      if (plaidSubtype.includes('mortgage') || plaidSubtype.includes('home')) {
        return { type: AccountType.LIABILITY, subtype: AccountSubtype.MORTGAGE };
      }
      return { type: AccountType.LIABILITY, subtype: AccountSubtype.LOAN };
    }

    if (plaidType === 'investment') {
      if (plaidSubtype.includes('roth')) {
        return { type: AccountType.INVESTMENT_PRETAX, subtype: AccountSubtype.ROTH_IRA };
      }
      if (plaidSubtype.includes('sep')) {
        return { type: AccountType.INVESTMENT_PRETAX, subtype: AccountSubtype.SEP_IRA };
      }
      if (plaidSubtype.includes('simple')) {
        return { type: AccountType.INVESTMENT_PRETAX, subtype: AccountSubtype.SIMPLE_IRA };
      }
      if (plaidSubtype.includes('401')) {
        return { type: AccountType.INVESTMENT_PRETAX, subtype: AccountSubtype.K_401 };
      }
      if (plaidSubtype.includes('403')) {
        return { type: AccountType.INVESTMENT_PRETAX, subtype: AccountSubtype.B_403 };
      }
      if (plaidSubtype.includes('ira')) {
        return { type: AccountType.INVESTMENT_PRETAX, subtype: AccountSubtype.TRADITIONAL_IRA };
      }
      if (plaidSubtype.includes('457')) {
        return { type: AccountType.INVESTMENT_PRETAX, subtype: AccountSubtype.B_457 };
      }
      if (plaidSubtype.includes('crypto')) {
        return { type: AccountType.INVESTMENT, subtype: AccountSubtype.CRYPTO };
      }

      if (plaidSubtype.includes('life') || plaidSubtype.includes('insurance')) {
        return { type: AccountType.INSURANCE, subtype: AccountSubtype.TERM_LIFE };
      }

      return { type: AccountType.INVESTMENT, subtype: AccountSubtype.SECURITIES };
    }

    return { type: AccountType.OTHER, subtype: AccountSubtype.OTHER };
  }

  async updateAccountCompleteness(params: {
    accountId: string;
    type: AccountType;
    subtype: AccountSubtype;
    accountData: any;
    tx: Prisma.TransactionClient;
  }) {
    const { accountId, type, subtype, tx, accountData } = params;
    const rule = COMPLETENESS_RULES[type]?.[subtype];
    if (!rule || !accountData) return;
    const completeness = this.calculateCompleteness(accountData, rule);
    await tx.account.update({
      where: { id: accountId, type, subtype },
      data: {
        completenessPercentage: completeness.percentage,
      },
    });
    return completeness;
  }

  calculateCompleteness<T extends object>(data: T, rule: CompletenessRule<T>) {
    // 1. Collect all applicable fields
    const fields = new Set<keyof T>();

    rule.required.forEach((f) => fields.add(f));
    rule.optional?.forEach((f) => fields.add(f));

    rule.conditional?.forEach((condition) => {
      if (condition.when(data)) {
        condition.required.forEach((f) => fields.add(f));
      }
    });

    const skippedFields = new Set(rule.skipped || []);
    const fieldsToCalculate = new Set([...fields].filter((f) => !skippedFields.has(f)));

    // 2. Check filled vs missing
    const filled: (keyof T)[] = [];
    const missing: (keyof T)[] = [];

    for (const field of fieldsToCalculate) {
      const value = data[field];
      const isFilled =
        value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0);

      if (isFilled) filled.push(field);
      else missing.push(field);
    }

    // 3. Calculate percentage
    const total = fieldsToCalculate.size;
    const percentage = total === 0 ? 0 : Math.round((filled.length / total) * 100);

    return {
      percentage,
      filledFields: filled,
      missingFields: missing,
      totalFields: total,
    };
  }

  async fetchAndReturnFullAccountBasedOnType(account: Account) {
    const { id: accountId, type } = account;
    switch (type) {
      case AccountType.BANK: {
        const bankAccount = await this.prisma.bankAccount.findUnique({
          where: { accountId },
        });
        return { ...account, bankAccount };
      }
      case AccountType.INVESTMENT: {
        const investmentAccount = await this.prisma.investmentAccount.findUnique({
          where: { accountId },
        });
        return { ...account, investmentAccount };
      }
      case AccountType.INVESTMENT_PRETAX: {
        const investmentPreTaxAccount = await this.prisma.investmentPreTaxAccount.findUnique({
          where: { accountId },
        });
        return { ...account, investmentPreTaxAccount };
      }
      case AccountType.LIABILITY: {
        const liabilityAccount = await this.prisma.liabilityAccount.findUnique({
          where: { accountId },
        });
        return { ...account, liabilityAccount };
      }
      case AccountType.INSURANCE: {
        const lifeInsuranceAccount = await this.prisma.lifeInsuranceAccount.findUnique({
          where: { accountId },
        });
        return { ...account, lifeInsuranceAccount };
      }
      case AccountType.REAL_ESTATE: {
        const realEstateAccount = await this.prisma.realEstateAccount.findUnique({
          where: { accountId },
        });
        return { ...account, realEstateAccount };
      }
      case AccountType.OTHER: {
        const otherAccount = await this.prisma.account.findUnique({
          where: { id: accountId },
        });
        return { ...account, otherAccount };
      }
      default:
        throw new NotFoundException('Account type not found');
    }
  }
}
