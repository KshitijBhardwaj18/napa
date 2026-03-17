import { Injectable } from '@nestjs/common';
import { tool, Tool } from 'ai';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';

@Injectable()
export class DelegateTools {
  constructor(private readonly prisma: PrismaService) {}

  getDelegateDetailsTool(ownerUserId: string): Tool {
    return tool({
      description:
        'Retrieve all delegates with their access levels, contact info, relationship, and status. Use when user asks about who has access to their account or about their delegates.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const delegates = await this.prisma.delegate.findMany({
            where: { inviterId: ownerUserId },
            include: {
              user: true,
            },
          });

          const delegateDetails = delegates.map((delegate) => ({
            name: `${delegate.user.firstName} ${delegate.user.lastName}`,
            email: delegate.user.email,
            phoneNumber: delegate.user.phoneNumber,
            permissionLevel: delegate.permissionLevel,
            relationship: delegate.relationship,
            status: delegate.status,
            invitedAt: delegate.invitedAt,
          }));

          return {
            success: true,
            data: {
              delegates: delegateDetails,
              totalDelegates: delegateDetails.length,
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
