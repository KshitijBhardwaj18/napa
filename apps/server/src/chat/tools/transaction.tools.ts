import { Injectable } from '@nestjs/common';
import { tool, Tool } from 'ai';
import { z } from 'zod';
import { PrismaService } from 'src/prisma/prisma.service';
import { getAccountName, getInstitutionName } from 'src/accounts/utils/helper.utils';
import { getHighestRiskSummary } from 'src/alerts/helpers/highest-risk.helper';

@Injectable()
export class TransactionTools {
  constructor(private readonly prisma: PrismaService) {}

  getAllRecentTransactionsTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve recent transactions across all accounts. Use when user asks about recent spending, transactions, or "what did I spend recently?". Maximum days allowed is 30 days.',
      inputSchema: z.object({
        days: z.number().optional().default(7).describe('Number of days to look back. Defaults to 7 days.'),
      }),
      execute: async ({ days }) => {
        if (days > 30) {
          return {
            success: false,
            error: 'Maximum days allowed is 30 days',
          };
        }
        try {
          const fromDate = new Date();
          fromDate.setDate(fromDate.getDate() - (days || 7));

          const result = await this.prisma.transaction.findMany({
            where: {
              userId: ownerUserId,
              date: {
                gte: fromDate,
              },
            },
            include: {
              account: {
                include: {
                  plaidAccount: true,
                  bankAccount: true,
                  investmentAccount: true,
                  investmentPreTaxAccount: true,
                  liabilityAccount: true,
                  lifeInsuranceAccount: true,
                  realEstateAccount: true,
                },
              },
              alerts: true,
            },
            orderBy: [
              {
                date: 'desc',
              },
              {
                createdAt: 'desc',
              },
            ],
          });

          const transactionsData = result.map((transaction) => ({
            id: transaction.id,
            accountId: transaction.accountId,
            accountName: transaction.account ? getAccountName(transaction.account) : null,
            institutionName: transaction.account ? getInstitutionName(transaction.account) : null,
            amount: transaction.amount,
            date: transaction.date,
            merchantName: transaction.merchantName,
            description: transaction.description,
            category: transaction.category,
            riskLevel: getHighestRiskSummary(transaction.alerts).riskLevel,
          }));

          return {
            success: true,
            message:
              'Show the exact dates only which are mentioned in the response, do not convert them into any other format.',
            data: {
              transactions: transactionsData,
              totalTransactions: result.length,
              periodDays: days,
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

  getAllRecentTransactionsByAccountTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve recent transactions for a specific account by ID. IMPORTANT: First call getAllAccounts to find the account ID, then use this tool with that ID. Maximum days allowed is 30 days.',
      inputSchema: z.object({
        accountId: z.string().describe('The account ID obtained from getAllAccounts or similar tool.'),
        days: z.number().optional().default(7).describe('Number of days to look back. Defaults to 7 days.'),
      }),
      execute: async ({ accountId, days }) => {
        try {
          if (days > 30) {
            return {
              success: false,
              error: 'Maximum days allowed is 30 days',
            };
          }
          const fromDate = new Date();
          fromDate.setDate(fromDate.getDate() - (days || 7));

          const result = await this.prisma.transaction.findMany({
            where: {
              userId: ownerUserId,
              accountId: accountId,
              date: {
                gte: fromDate,
              },
            },
            include: {
              account: {
                include: {
                  plaidAccount: true,
                  bankAccount: true,
                  investmentAccount: true,
                  investmentPreTaxAccount: true,
                  liabilityAccount: true,
                  lifeInsuranceAccount: true,
                  realEstateAccount: true,
                },
              },
              alerts: true,
            },
          });

          const transactionsData = result.map((transaction) => ({
            id: transaction.id,
            accountId: transaction.accountId,
            accountName: transaction.account ? getAccountName(transaction.account) : null,
            institutionName: transaction.account ? getInstitutionName(transaction.account) : null,
            amount: transaction.amount,
            date: transaction.date,
            merchantName: transaction.merchantName,
            description: transaction.description,
            category: transaction.category,
            paymentChannel: transaction.paymentChannel,
            riskLevel: getHighestRiskSummary(transaction.alerts).riskLevel,
          }));

          return {
            success: true,
            data: {
              transactions: transactionsData,
              totalTransactions: result.length,
              periodDays: days,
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
