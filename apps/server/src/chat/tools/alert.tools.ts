import { Injectable } from '@nestjs/common';
import { tool, Tool } from 'ai';
import { z } from 'zod';
import { RiskLevel } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { getAccountName, getInstitutionName } from 'src/accounts/utils/helper.utils';

@Injectable()
export class AlertTools {
  constructor(private readonly prisma: PrismaService) {}

  getAllAlertsTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve active financial alerts requiring attention. Use when user asks about alerts, warnings, issues, or things that need their attention.',
      inputSchema: z.object({
        riskLevel: z
          .enum(['HIGH', 'MEDIUM', 'LOW', 'CRITICAL'])
          .optional()
          .describe(
            'Filter by risk level (CRITICAL, HIGH, MEDIUM, LOW). If not specified, returns all non-resolved alerts.'
          ),
      }),
      execute: async ({ riskLevel }) => {
        try {
          const result = await this.prisma.alert.findMany({
            where: {
              userId: ownerUserId,
              riskLevel: riskLevel ? (riskLevel as RiskLevel) : { not: RiskLevel.NONE },
              isResolved: false,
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
            },
          });

          const alertsData = result.map((alert) => ({
            id: alert.id,
            title: alert.title,
            riskLevel: alert.riskLevel,
            description: alert.description,
            alertType: alert.alertType,
            accountName: alert.account ? getAccountName(alert.account) : null,
            institutionName: alert.account ? getInstitutionName(alert.account) : null,
          }));

          return {
            success: true,
            data: {
              alerts: alertsData,
              totalAlerts: result.length,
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
