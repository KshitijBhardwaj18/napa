import { Injectable } from '@nestjs/common';
import { DelegateTools } from './tools/delegate.tools';
import { AccountTools } from './tools/account.tools';
import { FinancialTools } from './tools/financial.tools';
import { TransactionTools } from './tools/transaction.tools';
import { AlertTools } from './tools/alert.tools';
import { AppHelpTools } from './tools/app-help.tools';

@Injectable()
export class ToolsService {
  constructor(
    private readonly delegateTools: DelegateTools,
    private readonly accountTools: AccountTools,
    private readonly financialTools: FinancialTools,
    private readonly transactionTools: TransactionTools,
    private readonly alertTools: AlertTools,
    private readonly appHelpTools: AppHelpTools
  ) {}

  getTools(ownerUserId: string, currentUserId: string) {
    return {
      // Financial Tools
      get_financial_summary: this.financialTools.getFinancialSummaryTool(ownerUserId),
      get_net_worth: this.financialTools.getNetWorthTool(ownerUserId),

      // Delegate Tools
      get_delegate_details: this.delegateTools.getDelegateDetailsTool(ownerUserId),

      // Account tools
      get_all_assets: this.accountTools.getAllAssetsTool(ownerUserId),
      get_all_accounts: this.accountTools.getAllAccountsTool(ownerUserId),
      get_all_liabilities: this.accountTools.getAllLiabilitiesTool(ownerUserId),
      get_all_insurance: this.accountTools.getAllInsuranceTool(ownerUserId),
      get_all_unhealthy_accounts: this.accountTools.getAllUnhealthyAccountsTool(ownerUserId),
      get_specific_account: this.accountTools.getSpecificAccountTool(ownerUserId),

      // Transaction tools
      get_all_recent_transactions: this.transactionTools.getAllRecentTransactionsTool(ownerUserId),
      get_all_recent_transactions_by_account: this.transactionTools.getAllRecentTransactionsByAccountTool(ownerUserId),

      // Alert tools
      get_all_alerts: this.alertTools.getAllAlertsTool(ownerUserId),
      get_account_health: this.accountTools.getAccountHealthTool(ownerUserId),

      // App Help Tools
      help_add_account: this.appHelpTools.getAddAccountTool(),
      help_add_delegate: this.appHelpTools.getAddDelegateTool(),
      help_view_alerts: this.appHelpTools.getViewAlertsTool(),
      help_view_delegates: this.appHelpTools.getViewDelegatesTool(),
    };
  }
}
