import { Module } from '@nestjs/common';
import { PlaidTransactionsWebhookController } from './plaid-webhook.controller';
import { PlaidWebhookService } from './transactions-webhook.service';

@Module({
  controllers: [PlaidTransactionsWebhookController],
  providers: [PlaidWebhookService],
})
export class PlaidWebhookModule {}
