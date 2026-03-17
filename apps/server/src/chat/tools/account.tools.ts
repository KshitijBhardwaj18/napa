import { Injectable } from '@nestjs/common';
import { tool, Tool } from 'ai';
import { z } from 'zod';
import { AccountType, AccountHealthStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  getAccountName,
  getCurrentBalance,
  getInstitutionName,
  isAssetAccount,
  isUnhealthyAccount,
} from 'src/accounts/utils/helper.utils';
import { roundTo } from 'src/common/utils/parse';

@Injectable()
export class AccountTools {
  constructor(private readonly prisma: PrismaService) {}

  getAllAssetsTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve all asset accounts (bank, investment, retirement, real estate, insurance) with balances. Use when user asks about assets, savings, or accounts with positive value.',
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
              lifeInsuranceAccount: true,
              realEstateAccount: true,
            },
          });

          const assetAccounts = accounts.filter((account) => isAssetAccount(account));

          const assetsData = assetAccounts.map((account) => ({
            id: account.id,
            type: account.type,
            subtype: account.subtype,
            institutionName: getInstitutionName(account),
            accountName: getAccountName(account),
            balance: getCurrentBalance(account),
            healthStatus: account.healthStatus,
          }));

          return {
            success: true,
            data: {
              assets: assetsData,
              totalAssets: assetsData.length,
              totalValue: roundTo(assetsData.reduce((sum, asset) => sum + (asset.balance || 0), 0)),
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

  getAllLiabilitiesTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve all liability accounts (loans, mortgages, credit cards, debts) with balances. Use when user asks about debts, liabilities, or what they owe.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const accounts = await this.prisma.account.findMany({
            where: {
              userId: ownerUserId,
            },
            include: {
              plaidAccount: true,
              liabilityAccount: true,
            },
          });

          const liabilityAccounts = accounts.filter((account) => account.type === AccountType.LIABILITY);

          const liabilitiesData = liabilityAccounts.map((account) => ({
            id: account.id,
            type: account.type,
            subtype: account.subtype,
            institutionName: getInstitutionName(account),
            accountName: getAccountName(account),
            balance: getCurrentBalance(account),
            healthStatus: account.healthStatus,
          }));

          return {
            success: true,
            data: {
              liabilities: liabilitiesData,
              totalLiabilities: liabilitiesData.length,
              totalValue: roundTo(liabilitiesData.reduce((sum, liability) => sum + (liability.balance || 0), 0)),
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

  getAllInsuranceTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve all insurance policies with coverage details, premiums, and cash values. Use when user asks specifically about insurance coverage or policies.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const accounts = await this.prisma.account.findMany({
            where: {
              userId: ownerUserId,
            },
            include: {
              plaidAccount: true,
              lifeInsuranceAccount: true,
            },
          });

          const insuranceAccounts = accounts.filter((account) => account.type === AccountType.INSURANCE);

          const insuranceData = insuranceAccounts.map((account) => ({
            id: account.id,
            type: account.type,
            subtype: account.subtype,
            institutionName: getInstitutionName(account),
            accountName: getAccountName(account),
            policyNumber: account.lifeInsuranceAccount?.policyNumber,
            coverageAmount: account.lifeInsuranceAccount?.coverageAmount,
            monthlyPremium: account.lifeInsuranceAccount?.monthlyPremium,
            cashValue: account.lifeInsuranceAccount?.cashValue,
            policyStartDate: account.lifeInsuranceAccount?.policyStartDate,
            policyEndDate: account.lifeInsuranceAccount?.policyEndDate,
          }));

          return {
            success: true,
            data: {
              insuranceAccounts: insuranceData,
              totalInsuranceAccounts: insuranceData.length,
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

  getAllUnhealthyAccountsTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve accounts with health issues (unhealthy or needs attention status). Use when user asks about problematic accounts or which accounts need fixing.',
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

          const unhealthyAccounts = accounts.filter((account) => isUnhealthyAccount(account));

          const unhealthyData = unhealthyAccounts.map((account) => ({
            id: account.id,
            type: account.type,
            subtype: account.subtype,
            institutionName: getInstitutionName(account),
            accountName: getAccountName(account),
            balance: getCurrentBalance(account),
            healthStatus: account.healthStatus,
          }));

          return {
            success: true,
            data: {
              unhealthyAccounts: unhealthyData,
              totalUnhealthyAccounts: unhealthyData.length,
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

  getAllAccountsTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve all accounts grouped by type with institution names, account names, and balances. Use when user asks "what accounts do I have?" or wants a complete account overview.',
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

          const accountsByType: Record<string, unknown[]> = {};

          for (const account of accounts) {
            const accountTypeName = account.type;

            if (!accountsByType[accountTypeName]) {
              accountsByType[accountTypeName] = [];
            }

            accountsByType[accountTypeName].push({
              id: account.id,
              institutionName: getInstitutionName(account),
              accountName: getAccountName(account),
              subtype: account.subtype,
              balance: getCurrentBalance(account),
              healthStatus: account.healthStatus,
            });
          }

          return {
            success: true,
            data: {
              accountsByType,
              totalAccounts: accounts.length,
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

  getSpecificAccountTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve detailed information for a specific account by ID. IMPORTANT: First call getAllAccounts to find the account ID, then use this tool with that ID.',
      inputSchema: z.object({
        accountId: z.string().describe('The account ID obtained from getAllAccounts or similar tool.'),
      }),
      execute: async ({ accountId }) => {
        try {
          const account = await this.prisma.account.findUnique({
            where: {
              userId: ownerUserId,
              id: accountId,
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

          if (!account) {
            return { success: false, error: 'Account not found' };
          }

          const accountData = {
            id: account.id,
            type: account.type,
            subtype: account.subtype,
            institutionName: getInstitutionName(account),
            accountName: getAccountName(account),
            balance: getCurrentBalance(account),
            healthStatus: account.healthStatus,
          };

          return { success: true, data: { account: accountData } };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
          };
        }
      },
    });
  }

  getAccountHealthTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve accounts grouped by health status (healthy, needs attention, unhealthy). Use when user asks about account health or wants to see which accounts are doing well vs poorly.',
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

          const healthBreakdown: Record<string, unknown[]> = {
            HEALTHY: [],
            NEEDS_ATTENTION: [],
            UNHEALTHY: [],
          };

          for (const account of accounts) {
            const healthStatus = account.healthStatus || AccountHealthStatus.HEALTHY;
            const accountData = {
              id: account.id,
              type: account.type,
              subtype: account.subtype,
              institutionName: getInstitutionName(account),
              accountName: getAccountName(account),
              balance: getCurrentBalance(account),
              healthScore: account.healthScore,
            };

            healthBreakdown[healthStatus].push(accountData);
          }

          return {
            success: true,
            data: {
              healthBreakdown,
              summary: {
                healthy: healthBreakdown.HEALTHY.length,
                needsAttention: healthBreakdown.NEEDS_ATTENTION.length,
                unhealthy: healthBreakdown.UNHEALTHY.length,
                total: accounts.length,
              },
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
