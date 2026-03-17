import { Injectable, Logger } from '@nestjs/common';
import { PlaidTransactionsWebhookDto } from './dto/plaid-webhook.dto';

@Injectable()
export class PlaidWebhookService {
  private readonly logger = new Logger(PlaidWebhookService.name);

  handleSyncUpdatesAvailable(payload: PlaidTransactionsWebhookDto) {
    this.logger.log(
      `SYNC_UPDATES_AVAILABLE for item ${payload.item_id} - Initial complete: ${payload.initial_update_complete}, Historical complete: ${payload.historical_update_complete}`
    );

    if (payload.initial_update_complete === true) {
      this.logger.log(`Item ${payload.item_id} has 30+ days of transaction history available`);
    }

    if (payload.historical_update_complete === true) {
      this.logger.log(`Item ${payload.item_id} has full 24-month transaction history available`);
    }

    this.logger.log(`Call /transactions/sync with stored cursor for item ${payload.item_id} to retrieve updates`);
  }

  handleInitialUpdate(payload: PlaidTransactionsWebhookDto) {
    this.logger.log(`INITIAL_UPDATE for item ${payload.item_id} - 30 days of transactions ready`);
    this.logger.log(`Fetch initial 30 days of transactions via /transactions/get for item ${payload.item_id}`);
  }

  handleHistoricalUpdate(payload: PlaidTransactionsWebhookDto) {
    this.logger.log(`HISTORICAL_UPDATE for item ${payload.item_id} - Full historical transactions ready`);
    this.logger.log(
      `Fetch full historical transactions (up to 24 months) via /transactions/get for item ${payload.item_id}`
    );
  }

  handleDefaultUpdate(payload: PlaidTransactionsWebhookDto) {
    const newTransactionsCount = payload.new_transactions || 0;
    this.logger.log(`DEFAULT_UPDATE for item ${payload.item_id} - ${newTransactionsCount} new transactions available`);

    if (newTransactionsCount > 0) {
      this.logger.log(`Fetch 7-14 days of transactions via /transactions/get for item ${payload.item_id}`);
      this.logger.log(`Compare transaction_id fields to identify new vs existing transactions`);
      this.logger.log(`Do not rely on new_transactions count as it can be unreliable`);
    }
  }

  handleTransactionsRemoved(payload: PlaidTransactionsWebhookDto) {
    const removedCount = payload.removed_transactions?.length || 0;
    this.logger.log(`TRANSACTIONS_REMOVED for item ${payload.item_id} - ${removedCount} transactions removed`);

    if (payload.removed_transactions && payload.removed_transactions.length > 0) {
      this.logger.debug(`Removed transaction IDs: ${payload.removed_transactions.join(', ')}`);
      this.logger.log(`Remove corresponding transactions from database using these transaction IDs`);
      this.logger.log(`Common reasons: pending->posted transition, canceled transactions, transaction churn`);
    }
  }

  handleRecurringTransactionsUpdate(payload: PlaidTransactionsWebhookDto) {
    this.logger.log(`RECURRING_TRANSACTIONS_UPDATE for item ${payload.item_id}`);
    this.logger.log(`Update recurring transactions data for item ${payload.item_id}`);
  }

  handleError(payload: PlaidTransactionsWebhookDto) {
    if (payload.error) {
      this.logger.error(
        `Webhook error for item ${payload.item_id}: ${payload.error.error_code} - ${payload.error.error_message}`
      );

      if (payload.error.error_code === 'ITEM_LOGIN_REQUIRED') {
        this.logger.warn(`Item ${payload.item_id} requires user to re-authenticate`);
      }

      if (payload.error.error_code === 'INVALID_ACCESS_TOKEN') {
        this.logger.warn(`Item ${payload.item_id} has invalid access token`);
      }
    }
  }
}
