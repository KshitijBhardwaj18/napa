import { Tool, tool } from 'ai';
import * as fs from 'fs/promises';
import { z } from 'zod';

export class AppHelpTools {
  constructor() {}

  getAddAccountTool(): Tool {
    return tool({
      description:
        'MUST USE for any question about accounts in Sentinel — what accounts are, how to add/connect/link accounts, account types, or how accounts work. This is the source of truth for account-related platform information.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const content = await fs.readFile('src/chat/tools/help-docs/add-account.md', 'utf-8');

          return {
            success: true,
            data: content,
          };
        } catch (error) {
          console.error('Error reading manual file:', error);
          return {
            success: false,
            error: 'Failed to retrieve help documentation.',
          };
        }
      },
    });
  }

  getAddDelegateTool(): Tool {
    return tool({
      description:
        'MUST USE for any question about delegates — what delegates are, how to add/invite delegates, permission levels (Edit Access, Full View, Limited View), or how delegate access works. This is the source of truth for delegate-related platform information.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const content = await fs.readFile('src/chat/tools/help-docs/add-delegate.md', 'utf-8');

          return {
            success: true,
            data: content,
          };
        } catch (error) {
          console.error('Error reading manual file:', error);
          return {
            success: false,
            error: 'Failed to retrieve help documentation.',
          };
        }
      },
    });
  }

  getViewAlertsTool(): Tool {
    return tool({
      description:
        'MUST USE for any question about alerts — what alerts are, alert types, priority/risk levels (Critical, High, Medium, Low), or how alerts work. This is the source of truth for alert-related platform information.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const content = await fs.readFile('src/chat/tools/help-docs/view-alerts.md', 'utf-8');

          return {
            success: true,
            data: content,
          };
        } catch (error) {
          console.error('Error reading manual file:', error);
          return {
            success: false,
            error: 'Failed to retrieve help documentation.',
          };
        }
      },
    });
  }

  getViewDelegatesTool(): Tool {
    return tool({
      description:
        'MUST USE for questions about managing existing delegates — editing permissions, revoking access, resending invitations, or viewing delegate status. Use alongside help_add_delegate for complete delegate information.',
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const content = await fs.readFile('src/chat/tools/help-docs/view-delegates.md', 'utf-8');

          return {
            success: true,
            data: content,
          };
        } catch (error) {
          console.error('Error reading manual file:', error);
          return {
            success: false,
            error: 'Failed to retrieve help documentation.',
          };
        }
      },
    });
  }
}
