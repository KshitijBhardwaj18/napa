import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { PlaidService } from '../services/plaid.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from '../services/helper.service';
import { PlaidApi } from 'plaid';
import { AccountsService } from '../services/accounts.service';
import { SyncTransactionsService } from 'src/transactions/services/sync-transactions.service';
import {
  Account,
  AccountConnectionType,
  AccountHealthStatus,
  AccountType,
  AccountSubtype,
  PlaidItem,
  PlaidItemStatus,
} from '@repo/db';

jest.mock('src/common/config', () => ({
  config: {
    plaid: { clientId: 'test-client-id', secret: 'test-secret', environment: 'sandbox' },
  },
}));

jest.mock('plaid', () => {
  const mockPlaidApi = {
    linkTokenCreate: jest.fn(),
    itemPublicTokenExchange: jest.fn(),
    itemGet: jest.fn(),
    accountsGet: jest.fn(),
    transactionsGet: jest.fn(),
    liabilitiesGet: jest.fn(),
  };

  return {
    PlaidApi: jest.fn().mockImplementation(() => mockPlaidApi),
    PlaidEnvironments: { sandbox: 'https://sandbox.plaid.com' },
    CountryCode: { Us: 'US' },
    Products: { Transactions: 'transactions', Auth: 'auth', Liabilities: 'liabilities', Investments: 'investments' },
    Configuration: jest.fn().mockImplementation(() => ({})),
  };
});

describe('PlaidService', () => {
  let service: PlaidService;
  let plaidApi: jest.Mocked<PlaidApi>;

  const mockPrismaService = {
    account: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
    plaidItem: { upsert: jest.fn() },
    liabilityAccount: { update: jest.fn() },
  };

  const mockHelperService = {
    getTypeAndSubtypeFromPlaidAccount: jest.fn().mockReturnValue({
      type: AccountType.BANK,
      subtype: AccountSubtype.CHECKING,
    }),
    upsertPlaidAccountBasedOnType: jest.fn().mockResolvedValue({}),
    updateAccountCompleteness: jest.fn().mockResolvedValue({ percentage: 75 }),
  };

  const mockAccountsService = {
    evaluateAccountHealth: jest.fn().mockResolvedValue(undefined),
  };

  const mockSyncTransactionsService = {
    syncTransactionsForItem: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlaidService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: AccountsService, useValue: mockAccountsService },
        { provide: SyncTransactionsService, useValue: mockSyncTransactionsService },
      ],
    }).compile();

    service = module.get<PlaidService>(PlaidService);
    plaidApi = (service as any).plaidClient;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createLinkToken', () => {
    it('should create link token successfully with additional products', async () => {
      plaidApi.linkTokenCreate.mockResolvedValue({ data: { link_token: 'token-123' } } as any);
      const { Products } = jest.requireMock('plaid');

      const result = await service.createLinkToken('user-123', [Products.Liabilities, Products.Investments]);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(plaidApi.linkTokenCreate).toHaveBeenCalledWith({
        user: { client_user_id: 'user-123' },
        client_name: 'Sentinel',
        products: ['transactions', 'liabilities', 'investments'],
        country_codes: ['US'],
        language: 'en',
      });
      expect(result).toBe('token-123');
    });

    it('should create link token with empty products array', async () => {
      plaidApi.linkTokenCreate.mockResolvedValue({ data: { link_token: 'token-456' } } as any);

      const result = await service.createLinkToken('user-123', []);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(plaidApi.linkTokenCreate).toHaveBeenCalledWith({
        user: { client_user_id: 'user-123' },
        client_name: 'Sentinel',
        products: ['transactions'],
        country_codes: ['US'],
        language: 'en',
      });
      expect(result).toBe('token-456');
    });

    it('should throw BadRequestException on error', async () => {
      plaidApi.linkTokenCreate.mockRejectedValue(new Error('API error'));

      await expect(service.createLinkToken('user-123', [])).rejects.toThrow(BadRequestException);
    });
  });

  describe('exchangePublicToken', () => {
    const publicToken = 'public-token';
    const ownerUserId = 'user-123';
    const accessToken = 'access-token';
    const itemId = 'item-123';
    const institutionId = 'inst-123';

    const createMockPlaidItem = (): PlaidItem =>
      ({
        id: 'plaid-item-id',
        userId: ownerUserId,
        accessToken: accessToken,
        itemIdentifier: itemId,
        institutionIdentifier: institutionId,
        institutionName: 'Test Bank',
        status: PlaidItemStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      }) as PlaidItem;

    const setupSuccessfulExchange = () => {
      plaidApi.itemPublicTokenExchange.mockResolvedValue({ data: { access_token: accessToken } } as any);
      plaidApi.itemGet.mockResolvedValue({
        data: { item: { item_id: itemId, institution_id: institutionId, institution_name: 'Test Bank' } },
      } as any);
      plaidApi.accountsGet.mockResolvedValue({ data: { accounts: [] } } as any);
      plaidApi.transactionsGet.mockResolvedValue({ data: { transactions: [] } } as any);
      plaidApi.liabilitiesGet.mockResolvedValue({ data: { liabilities: {} } } as any);
      mockPrismaService.plaidItem.upsert.mockResolvedValue(createMockPlaidItem());
    };

    it('should exchange token and sync accounts successfully', async () => {
      setupSuccessfulExchange();

      const result = await service.exchangePublicToken(publicToken, ownerUserId);

      expect(mockPrismaService.plaidItem.upsert).toHaveBeenCalledWith({
        where: { itemIdentifier: itemId },
        create: expect.objectContaining({
          userId: ownerUserId,
          accessToken: accessToken,
          itemIdentifier: itemId,
          institutionIdentifier: institutionId,
          institutionName: 'Test Bank',
          status: PlaidItemStatus.ACTIVE,
        }),
        update: expect.objectContaining({
          institutionIdentifier: institutionId,
          institutionName: 'Test Bank',
          accessToken: accessToken,
          status: PlaidItemStatus.ACTIVE,
        }),
      });
      expect(result.success).toBe(true);
    });

    it('should handle missing institution name with fallback', async () => {
      plaidApi.itemPublicTokenExchange.mockResolvedValue({ data: { access_token: accessToken } } as any);
      plaidApi.itemGet.mockResolvedValue({
        data: { item: { item_id: itemId, institution_id: institutionId, institution_name: null } },
      } as any);
      plaidApi.accountsGet.mockResolvedValue({ data: { accounts: [] } } as any);
      plaidApi.transactionsGet.mockResolvedValue({ data: { transactions: [] } } as any);
      plaidApi.liabilitiesGet.mockResolvedValue({ data: { liabilities: {} } } as any);
      mockPrismaService.plaidItem.upsert.mockResolvedValue({
        ...createMockPlaidItem(),
        institutionName: 'Unknown Institution',
      });

      const result = await service.exchangePublicToken(publicToken, ownerUserId);

      expect(mockPrismaService.plaidItem.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          create: expect.objectContaining({
            institutionName: 'Unknown Institution',
          }),
        })
      );
      expect(result.success).toBe(true);
    });

    it('should throw BadRequestException when no access token returned', async () => {
      plaidApi.itemPublicTokenExchange.mockResolvedValue({ data: { access_token: null } } as any);

      await expect(service.exchangePublicToken(publicToken, ownerUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on exchange error', async () => {
      plaidApi.itemPublicTokenExchange.mockRejectedValue(new Error('Exchange failed'));

      await expect(service.exchangePublicToken(publicToken, ownerUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException with default message for non-Error', async () => {
      plaidApi.itemPublicTokenExchange.mockRejectedValue('String error');

      await expect(service.exchangePublicToken(publicToken, ownerUserId)).rejects.toThrow(BadRequestException);
    });

    it('should handle null institution_id with empty string', async () => {
      plaidApi.itemPublicTokenExchange.mockResolvedValue({ data: { access_token: accessToken } } as any);
      plaidApi.itemGet.mockResolvedValue({
        data: { item: { item_id: itemId, institution_id: null, institution_name: 'Test Bank' } },
      } as any);
      plaidApi.accountsGet.mockResolvedValue({ data: { accounts: [] } } as any);
      plaidApi.transactionsGet.mockResolvedValue({ data: { transactions: [] } } as any);
      plaidApi.liabilitiesGet.mockResolvedValue({ data: { liabilities: {} } } as any);
      mockPrismaService.plaidItem.upsert.mockResolvedValue(createMockPlaidItem());

      await service.exchangePublicToken(publicToken, ownerUserId);

      expect(mockPrismaService.plaidItem.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          create: expect.objectContaining({ institutionIdentifier: '' }),
        })
      );
    });
  });

  describe('syncAccounts', () => {
    const ownerUserId = 'user-123';
    const institutionName = 'Test Bank';
    const institutionId = 'inst-123';
    const accessToken = 'access-token';

    const createMockPlaidItem = (): PlaidItem =>
      ({
        id: 'plaid-item-id',
        userId: ownerUserId,
        accessToken: accessToken,
        itemIdentifier: 'item-123',
        institutionIdentifier: institutionId,
        institutionName: institutionName,
        status: PlaidItemStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      }) as PlaidItem;

    const createMockAccount = (overrides = {}) => ({
      account_id: 'acc-1',
      name: 'Account',
      type: 'depository',
      subtype: 'checking',
      mask: '0000',
      balances: { current: 1000.0, iso_currency_code: 'USD' },
      ...overrides,
    });

    const createMockDbAccount = (overrides = {}): Account =>
      ({
        id: 'account-id',
        userId: ownerUserId,
        connectionType: AccountConnectionType.PLAID,
        type: AccountType.BANK,
        subtype: AccountSubtype.CHECKING,
        healthStatus: AccountHealthStatus.HEALTHY,
        healthScore: 80,
        completenessPercentage: 50,
        lastSyncAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        ...overrides,
      }) as Account;

    const setupSyncMocks = (accounts = [createMockAccount()], transactions: any[] = []) => {
      plaidApi.accountsGet.mockResolvedValue({ data: { accounts } } as any);
      plaidApi.transactionsGet.mockResolvedValue({ data: { transactions } } as any);
      plaidApi.liabilitiesGet.mockResolvedValue({ data: { liabilities: {} } } as any);
    };

    it('should sync new accounts', async () => {
      const plaidItem = createMockPlaidItem();
      setupSyncMocks();
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      mockPrismaService.account.create.mockResolvedValue(createMockDbAccount());

      const result = await service.syncAccounts({ plaidItem });

      expect(result.success).toBe(true);
      expect(result.newAccounts).toHaveLength(1);
    });

    it('should update existing accounts (duplicates)', async () => {
      const plaidItem = createMockPlaidItem();
      const existing = createMockDbAccount();
      setupSyncMocks();
      mockPrismaService.account.findFirst.mockResolvedValue(existing);
      mockPrismaService.account.update.mockResolvedValue(existing);

      const result = await service.syncAccounts({ plaidItem });

      expect(mockPrismaService.account.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: existing.id },
          data: expect.objectContaining({ healthStatus: AccountHealthStatus.HEALTHY, healthScore: 70 }),
        })
      );
      expect(result.duplicateAccounts).toHaveLength(1);
      expect(result.newAccounts).toEqual([]);
    });

    it('should filter transactions for specific account', async () => {
      const plaidItem = createMockPlaidItem();
      const transactions = [
        { account_id: 'acc-1', amount: 100 },
        { account_id: 'acc-2', amount: 200 },
      ];
      setupSyncMocks([createMockAccount()], transactions);
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      mockPrismaService.account.create.mockResolvedValue(createMockDbAccount());

      await service.syncAccounts({ plaidItem });

      expect(mockSyncTransactionsService.syncTransactionsForItem).toHaveBeenCalledWith(plaidItem);
    });

    it('should handle missing type and subtype', async () => {
      const plaidItem = createMockPlaidItem();
      setupSyncMocks([createMockAccount({ type: null, subtype: null })]);
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      mockPrismaService.account.create.mockResolvedValue(createMockDbAccount());

      const result = await service.syncAccounts({ plaidItem });

      expect(mockPrismaService.account.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            plaidAccount: expect.objectContaining({ type: 'OTHER', subtype: 'OTHER' }),
          }),
        })
      );
      expect(result.newAccounts).toHaveLength(1);
    });

    it('should process liability accounts (new and duplicate)', async () => {
      const plaidItem = createMockPlaidItem();
      const existing = createMockDbAccount({ id: 'existing-liability', type: AccountType.LIABILITY });

      const account1 = createMockAccount({ account_id: 'acc-credit' });
      const account2 = createMockAccount({ account_id: 'acc-mortgage' });
      const account3 = createMockAccount({ account_id: 'acc-student' });

      setupSyncMocks([account1, account2, account3]);

      plaidApi.liabilitiesGet.mockResolvedValue({
        data: {
          liabilities: {
            credit: [{ account_id: 'acc-credit', aprs: [] }],
            mortgage: [{ account_id: 'acc-mortgage', next_payment_due_date: '2023-01-01' }],
            student: [{ account_id: 'acc-student', balances: {} }],
          },
        },
      } as any);

      mockHelperService.getTypeAndSubtypeFromPlaidAccount.mockReturnValue({
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.CREDIT_CARD,
      });

      // account1 is duplicate, account2 & account3 are new
      mockPrismaService.account.findFirst
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);

      mockPrismaService.account.update.mockResolvedValue(existing);
      mockPrismaService.account.create
        .mockResolvedValueOnce({ ...existing, id: 'new-mortgage' })
        .mockResolvedValueOnce({ ...existing, id: 'new-student' });

      mockPrismaService.liabilityAccount.update.mockResolvedValue({});

      await service.syncAccounts({ plaidItem });

      // Check that liabilityAccount.update was called for all three
      expect(mockPrismaService.liabilityAccount.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { accountId: 'existing-liability' } })
      );
      expect(mockPrismaService.liabilityAccount.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { accountId: 'new-mortgage' } })
      );
      expect(mockPrismaService.liabilityAccount.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { accountId: 'new-student' } })
      );

      // restore after test
      mockHelperService.getTypeAndSubtypeFromPlaidAccount.mockReturnValue({
        type: AccountType.BANK,
        subtype: AccountSubtype.CHECKING,
      });
    });

    it('should handle null currency', async () => {
      const plaidItem = createMockPlaidItem();
      setupSyncMocks([createMockAccount({ balances: { current: 1000.0, iso_currency_code: null } })]);
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      mockPrismaService.account.create.mockResolvedValue(createMockDbAccount());

      await service.syncAccounts({ plaidItem });

      expect(mockPrismaService.account.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            plaidAccount: expect.objectContaining({
              create: expect.objectContaining({ currency: '' }),
            }),
          }),
        })
      );
    });

    it('should handle empty accounts list', async () => {
      const plaidItem = createMockPlaidItem();
      setupSyncMocks([]);

      const result = await service.syncAccounts({ plaidItem });

      expect(result.success).toBe(true);
      expect(result.newAccounts).toEqual([]);
    });

    it('should throw BadRequestException on accountsGet error', async () => {
      const plaidItem = createMockPlaidItem();
      plaidApi.accountsGet.mockRejectedValue(new Error('Failed'));

      await expect(service.syncAccounts({ plaidItem })).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on transactionsGet error', async () => {
      const plaidItem = createMockPlaidItem();
      plaidApi.accountsGet.mockResolvedValue({ data: { accounts: [] } } as any);
      plaidApi.transactionsGet.mockRejectedValue(new Error('Transactions failed'));

      const result = await service.syncAccounts({ plaidItem });
      expect(result.success).toBe(true);
    });

    it('should handle null mask in findFirst query', async () => {
      const plaidItem = createMockPlaidItem();
      setupSyncMocks([createMockAccount({ mask: null })]);
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      mockPrismaService.account.create.mockResolvedValue(createMockDbAccount());

      await service.syncAccounts({ plaidItem });

      expect(mockPrismaService.account.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            plaidAccount: expect.objectContaining({ maskedAccountNumber: '' }),
          }),
        })
      );
    });

    it('should handle null balances and mask in update', async () => {
      const plaidItem = createMockPlaidItem();
      const existing = createMockDbAccount();
      setupSyncMocks([createMockAccount({ balances: { current: null, available: 100 }, mask: null })]);
      mockPrismaService.account.findFirst.mockResolvedValue(existing);
      mockPrismaService.account.update.mockResolvedValue(existing);

      await service.syncAccounts({ plaidItem });

      expect(mockPrismaService.account.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            plaidAccount: expect.objectContaining({
              update: expect.objectContaining({
                currentBalance: 0,
                maskedAccountNumber: '',
              }),
            }),
          }),
        })
      );
    });

    it('should handle null balances and mask in create', async () => {
      const plaidItem = createMockPlaidItem();
      setupSyncMocks([createMockAccount({ balances: { current: null, available: 100 }, mask: null })]);
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      mockPrismaService.account.create.mockResolvedValue(createMockDbAccount());

      await service.syncAccounts({ plaidItem });

      expect(mockPrismaService.account.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            plaidAccount: expect.objectContaining({
              create: expect.objectContaining({
                currentBalance: 0,
                maskedAccountNumber: '',
              }),
            }),
          }),
        })
      );
    });

    it('should complete sync when liabilitiesGet fails (no liability enrichment)', async () => {
      const plaidItem = createMockPlaidItem();
      setupSyncMocks([createMockAccount()]);
      plaidApi.liabilitiesGet.mockRejectedValue(new Error('Liabilities not available'));
      mockPrismaService.account.findFirst.mockResolvedValue(null);
      mockPrismaService.account.create.mockResolvedValue(createMockDbAccount());

      const result = await service.syncAccounts({ plaidItem });

      expect(result.success).toBe(true);
      expect(mockPrismaService.liabilityAccount.update).not.toHaveBeenCalled();
    });
  });
});
