import { Injectable } from '@nestjs/common';
import { tool, Tool } from 'ai';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { getCurrentBalance, isAssetAccount, isLiabilityAccount } from 'src/accounts/utils/helper.utils';
import { roundTo } from 'src/common/utils/parse';

@Injectable()
export class FinancialTools {
  constructor(private readonly prisma: PrismaService) {}

  getFinancialSummaryTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve a complete financial overview: total assets, liabilities, net worth, and account breakdown by type. Use for general questions like "how am I doing financially?" or "show me my finances."',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const accounts = await this.prisma.account.findMany({
            where: {
              userId: ownerUserId,
            },
            include: {
              plaidAccount: true,
              bankAccount: true,
              investmentAccount: true,
              investmentPreTaxAccount: true,
              liabilityAccount: true,
              lifeInsuranceAccount: true,
              realEstateAccount: true,
            },
          });

          let totalAssets = 0;
          let totalLiabilities = 0;
          const accountBreakdown: Record<string, { count: number; balance: number }> = {};

          for (const account of accounts) {
            const balance = Math.abs(getCurrentBalance(account) || 0);
            const accountTypeName = account.type;

            if (!accountBreakdown[accountTypeName]) {
              accountBreakdown[accountTypeName] = { count: 0, balance: 0 };
            }

            accountBreakdown[accountTypeName].count++;
            accountBreakdown[accountTypeName].balance += balance;

            if (isAssetAccount(account)) {
              totalAssets += balance;
            } else if (isLiabilityAccount(account)) {
              totalLiabilities += balance;
            }
          }

          const netWorth = totalAssets - totalLiabilities;

          return {
            success: true,
            data: {
              totalAssets: roundTo(totalAssets),
              totalLiabilities: roundTo(totalLiabilities),
              netWorth: roundTo(netWorth),
              totalAccounts: accounts.length,
              accountBreakdown,
            },
          };
        } catch (error) {
          console.log('error', error);
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
          };
        }
      },
    });
  }

  getNetWorthTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve total assets, total liabilities, and net worth calculation. Use when user specifically asks about their net worth.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const accounts = await this.prisma.account.findMany({
            where: {
              userId: ownerUserId,
            },
            include: {
              plaidAccount: true,
              bankAccount: true,
              investmentAccount: true,
              investmentPreTaxAccount: true,
              liabilityAccount: true,
              lifeInsuranceAccount: true,
              realEstateAccount: true,
            },
          });

          let totalAssets = 0;
          let totalLiabilities = 0;

          for (const account of accounts) {
            const balance = Math.abs(getCurrentBalance(account) || 0);

            if (isAssetAccount(account)) {
              totalAssets += balance;
            } else if (isLiabilityAccount(account)) {
              totalLiabilities += balance;
            }
          }

          const netWorth = totalAssets - totalLiabilities;

          return {
            success: true,
            data: {
              totalAssets: roundTo(totalAssets),
              totalLiabilities: roundTo(totalLiabilities),
              netWorth: roundTo(netWorth),
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
          };
        }
      },
    });
  }
}
