import { PrismaService } from 'src/prisma/prisma.service';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AccountType, UserRole } from '@repo/db';
import { FullAccount } from 'src/alerts/services/account-health.service';

@Injectable()
export class SnapshotService {
  private readonly logger = new Logger(SnapshotService.name);
  constructor(private readonly prisma: PrismaService) {}

  async createSnapshotOfAccount(account: FullAccount) {
    let currentValue = 0;
    const type = account.type;
    const subtype = account.subtype;
    let accountName: string | undefined;
    let institutionName: string | undefined;
    let accountNumber: string | undefined;

    if (type === AccountType.BANK) {
      currentValue = account.bankAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
      accountName = account.bankAccount?.accountName;
      institutionName = account.bankAccount?.institutionName;
      accountNumber = account.bankAccount?.accountNumber || undefined;
    } else if (type === AccountType.INVESTMENT) {
      currentValue = account.investmentAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
      accountName = account.investmentAccount?.accountName;
      institutionName = account.investmentAccount?.institutionName;
      accountNumber = account.investmentAccount?.accountNumber || undefined;
    } else if (type === AccountType.INVESTMENT_PRETAX) {
      currentValue = account.investmentPreTaxAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
      accountName = account.investmentPreTaxAccount?.accountName;
      institutionName = account.investmentPreTaxAccount?.institutionName;
      accountNumber = account.investmentPreTaxAccount?.accountNumber || undefined;
    } else if (type === AccountType.LIABILITY) {
      currentValue = account.liabilityAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
      accountName = account.liabilityAccount?.accountName;
      institutionName = account.liabilityAccount?.institutionName;
      accountNumber = account.liabilityAccount?.accountNumber || undefined;
    } else if (type === AccountType.INSURANCE) {
      currentValue = account.lifeInsuranceAccount?.cashValue || account.plaidAccount?.currentBalance || 0;
      accountName = account.lifeInsuranceAccount?.accountName;
      institutionName = account.lifeInsuranceAccount?.institutionName;
      accountNumber = account.lifeInsuranceAccount?.policyNumber;
    } else if (type === AccountType.REAL_ESTATE) {
      currentValue = account.realEstateAccount?.currentValue || account.realEstateAccount?.purchasePrice || 0;
    }
    const snapshot = await this.prisma.accountSnapshot.create({
      data: {
        accountId: account.id,
        userId: account.userId,
        type,
        subtype,
        currentValue,
        accountName,
        institutionName,
        accountNumber,
        creditLimit: account.liabilityAccount?.creditLimit,
        monthlyPremium: account.lifeInsuranceAccount?.monthlyPremium,
        interestRate: account.bankAccount?.interestRate,
        yearToDateReturn: account.investmentAccount?.yearToDateReturn,
      },
    });
    this.logger.log(
      `Created snapshot for account ${account.id} ${account.type} ${account.subtype} with id ${snapshot.id}`
    );
    return snapshot;
  }
}
