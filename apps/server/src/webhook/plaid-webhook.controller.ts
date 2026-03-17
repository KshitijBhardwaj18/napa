import { Body, Controller, HttpCode, HttpStatus, Logger, Post, SetMetadata } from '@nestjs/common';
import { PlaidWebhookService } from './transactions-webhook.service';
import { PlaidTransactionsWebhookDto } from './dto/plaid-webhook.dto';

@Controller('plaid/webhook')
@SetMetadata('isPublic', true)
export class PlaidTransactionsWebhookController {
  private readonly logger = new Logger(PlaidTransactionsWebhookController.name);

  constructor(private readonly plaidWebhookService: PlaidWebhookService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  handleTransactionsWebhook(@Body() payload: PlaidTransactionsWebhookDto) {
    switch (payload.webhook_code) {
      case 'SYNC_UPDATES_AVAILABLE':
        this.plaidWebhookService.handleSyncUpdatesAvailable(payload);
        break;

      case 'INITIAL_UPDATE':
        this.plaidWebhookService.handleInitialUpdate(payload);
        break;

      case 'HISTORICAL_UPDATE':
        this.plaidWebhookService.handleHistoricalUpdate(payload);
        break;

      case 'DEFAULT_UPDATE':
        this.plaidWebhookService.handleDefaultUpdate(payload);
        break;

      case 'TRANSACTIONS_REMOVED':
        this.plaidWebhookService.handleTransactionsRemoved(payload);
        break;

      case 'RECURRING_TRANSACTIONS_UPDATE':
        this.plaidWebhookService.handleRecurringTransactionsUpdate(payload);
        break;

      default:
        this.logger.warn(`Unknown webhook code: ${String(payload.webhook_code)}`);
    }

    if (payload.error) {
      this.plaidWebhookService.handleError(payload);
    }

    return { received: true };
  }
}
