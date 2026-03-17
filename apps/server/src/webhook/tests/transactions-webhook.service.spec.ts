import { Test, TestingModule } from '@nestjs/testing';
import { PlaidWebhookService } from '../transactions-webhook.service';
import { PlaidTransactionsWebhookDto } from '../dto/plaid-webhook.dto';

describe('PlaidWebhookService', () => {
  let service: PlaidWebhookService;
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;
  let debugSpy: jest.SpyInstance;
  const basePayload: PlaidTransactionsWebhookDto = {
    item_id: 'item-1',
    webhook_type: 'TRANSACTIONS',
    webhook_code: 'SYNC_UPDATES_AVAILABLE',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlaidWebhookService],
    }).compile();
    service = module.get(PlaidWebhookService);
    logSpy = jest.spyOn(service['logger'], 'log').mockImplementation();
    warnSpy = jest.spyOn(service['logger'], 'warn').mockImplementation();
    errorSpy = jest.spyOn(service['logger'], 'error').mockImplementation();
    debugSpy = jest.spyOn(service['logger'], 'debug').mockImplementation();
  });

  afterEach(() => jest.restoreAllMocks());

  it('should be defined', () => expect(service).toBeDefined());

  it('handleSyncUpdatesAvailable logs and handles initial/historical flags', () => {
    service.handleSyncUpdatesAvailable({
      ...basePayload,
      webhook_code: 'SYNC_UPDATES_AVAILABLE',
      initial_update_complete: true,
      historical_update_complete: true,
    });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('SYNC_UPDATES_AVAILABLE'));
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('30+ days'));
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('24-month'));
  });

  it('handleInitialUpdate logs', () => {
    service.handleInitialUpdate({ ...basePayload, webhook_code: 'INITIAL_UPDATE' });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('INITIAL_UPDATE'));
  });

  it('handleHistoricalUpdate logs', () => {
    service.handleHistoricalUpdate({ ...basePayload, webhook_code: 'HISTORICAL_UPDATE' });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('HISTORICAL_UPDATE'));
  });

  it('handleDefaultUpdate logs new_transactions and extra message when > 0', () => {
    service.handleDefaultUpdate({
      ...basePayload,
      webhook_code: 'DEFAULT_UPDATE',
      new_transactions: 5,
    });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('5 new transactions'));
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('7-14 days'));
  });

  it('handleDefaultUpdate does not log 7-14 days when new_transactions is 0', () => {
    service.handleDefaultUpdate({
      ...basePayload,
      webhook_code: 'DEFAULT_UPDATE',
      new_transactions: 0,
    });
    const calls = logSpy.mock.calls.map((c) => c[0]);
    expect(calls.some((s) => s.includes('7-14 days'))).toBe(false);
  });

  it('handleTransactionsRemoved logs and debug when removed_transactions present', () => {
    service.handleTransactionsRemoved({
      ...basePayload,
      webhook_code: 'TRANSACTIONS_REMOVED',
      removed_transactions: ['tx1', 'tx2'],
    });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('2 transactions removed'));
    expect(debugSpy).toHaveBeenCalledWith(expect.stringContaining('tx1'));
  });

  it('handleTransactionsRemoved does not debug when removed_transactions empty', () => {
    service.handleTransactionsRemoved({
      ...basePayload,
      webhook_code: 'TRANSACTIONS_REMOVED',
      removed_transactions: [],
    });
    expect(debugSpy).not.toHaveBeenCalled();
  });

  it('handleRecurringTransactionsUpdate logs', () => {
    service.handleRecurringTransactionsUpdate({
      ...basePayload,
      webhook_code: 'RECURRING_TRANSACTIONS_UPDATE',
    });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('RECURRING_TRANSACTIONS_UPDATE'));
  });

  it('handleError logs error and ITEM_LOGIN_REQUIRED warn', () => {
    service.handleError({
      ...basePayload,
      error: { error_code: 'ITEM_LOGIN_REQUIRED', error_message: 'Re-auth needed' },
    });
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('ITEM_LOGIN_REQUIRED'));
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('re-authenticate'));
  });

  it('handleError logs INVALID_ACCESS_TOKEN warn', () => {
    service.handleError({
      ...basePayload,
      error: { error_code: 'INVALID_ACCESS_TOKEN', error_message: 'Bad token' },
    });
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('invalid access token'));
  });

  it('handleError does nothing when payload has no error', () => {
    service.handleError({ ...basePayload });
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
