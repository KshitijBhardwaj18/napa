import { Module, forwardRef } from '@nestjs/common';
import { SyncTransactionsService } from './services/sync-transactions.service';
import { TransactionsController } from './transactions.controller';
import { AccountsModule } from 'src/accounts/accounts.module';
import { TransactionsCrudService } from './services/crud.service';
import { AlertsModule } from 'src/alerts/alerts.module';

@Module({
  imports: [forwardRef(() => AccountsModule), AlertsModule],
  controllers: [TransactionsController],
  providers: [SyncTransactionsService, TransactionsCrudService],
  exports: [SyncTransactionsService, TransactionsCrudService],
})
export class TransactionsModule {}
