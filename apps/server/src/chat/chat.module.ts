import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { DelegateTools } from './tools/delegate.tools';
import { ToolsService } from './tools.service';
import { AccountTools } from './tools/account.tools';
import { FinancialTools } from './tools/financial.tools';
import { TransactionTools } from './tools/transaction.tools';
import { AlertTools } from './tools/alert.tools';
import { AppHelpTools } from './tools/app-help.tools';

@Module({
  imports: [],
  controllers: [ChatController],
  providers: [
    ChatService,
    DelegateTools,
    ToolsService,
    AccountTools,
    FinancialTools,
    TransactionTools,
    AlertTools,
    AppHelpTools,
  ],
  exports: [ChatService],
})
export class ChatModule {}
