import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BankAccountService } from '../services/bank-account.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountType } from '@repo/db';
import { HelperService } from '../services/helper.service';
import { AccountsService } from '../services/accounts.service';

describe('BankAccountService', () => {
  let service: BankAccountService;
  let helperService: jest.Mocked<HelperService>;
  let accountsService: jest.Mocked<AccountsService>;

  const mockPrismaService = {
    $transaction: jest.fn(),
  };

  const mockHelperService = {
    updateAccountCompleteness: jest.fn() as unknown as jest.Mock,
  };

  const mockAccountsService = {
    evaluateAccountHealth: jest.fn() as unknown as jest.Mock,
  };

  const createBankAccountDto = (overrides = {}) =>
    ({
      subtype: 'checking',
      accountName: 'My Checking',
      institutionName: 'Test Bank',
      accountNumber: '1234567890',
      currentBalance: 1000,
      institutionRoutingNumber: '123456789',
      accountHolderName: 'John Doe',
      ownershipType: 'INDIVIDUAL',
      ...overrides,
    }) as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BankAccountService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: AccountsService, useValue: mockAccountsService },
      ],
    }).compile();

    service = module.get<BankAccountService>(BankAccountService);
    helperService = module.get(HelperService);
    accountsService = module.get(AccountsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).helperService).toBe(mockHelperService);
    expect((service as any).accountsService).toBe(mockAccountsService);
  });

  describe('createBankAccount', () => {
    it('should create bank account successfully', async () => {
      const bankAccountDto = createBankAccountDto();
      const ownerUserId = 'user-123';
      const mockAccount = { id: 'account-1' };
      const mockBankAccount = { accountId: 'account-1', accountName: 'My Checking' };

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue(mockAccount),
          },
          bankAccount: {
            create: jest.fn().mockResolvedValue(mockBankAccount),
          },
        };
        return await callback(tx);
      });

      await service.createBankAccount(bankAccountDto, ownerUserId);

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(mockHelperService.updateAccountCompleteness).toHaveBeenCalled();
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({ ownerUserId, accountId: 'account-1' });
    });

    it('should create bank account with maturityDate', async () => {
      const bankAccountDto = createBankAccountDto({
        subtype: 'cd',
        accountName: 'My CD',
        currentBalance: 5000,
        maturityDate: '2025-12-31',
      });
      const ownerUserId = 'user-123';

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'account-1' }),
          },
          bankAccount: {
            create: jest.fn().mockResolvedValue({ accountId: 'account-1' }),
          },
        };
        return await callback(tx);
      });

      await service.createBankAccount(bankAccountDto, ownerUserId);

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });

    it('should create bank account without maturityDate', async () => {
      const bankAccountDto = createBankAccountDto({
        subtype: 'savings',
        accountName: 'My Savings',
        currentBalance: 2000,
      });
      const ownerUserId = 'user-123';

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'account-1' }),
          },
          bankAccount: {
            create: jest.fn().mockResolvedValue({ accountId: 'account-1' }),
          },
        };
        return await callback(tx);
      });

      await service.createBankAccount(bankAccountDto, ownerUserId);

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });
  });

  describe('updateBankAccount', () => {
    it('should update bank account successfully', async () => {
      const bankAccountDto = { accountName: 'Updated Account' };
      const ownerUserId = 'user-123';
      const accountId = 'account-1';
      const existingAccount = { id: accountId, type: AccountType.BANK, subtype: 'CHECKING', bankAccount: {} };

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            findUnique: jest.fn().mockResolvedValue(existingAccount),
          },
          bankAccount: {
            update: jest.fn().mockResolvedValue({ accountId, accountName: 'Updated Account' }),
          },
        };
        return await callback(tx);
      });

      await service.updateBankAccount(bankAccountDto, ownerUserId, accountId);

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(mockHelperService.updateAccountCompleteness).toHaveBeenCalled();
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({
        ownerUserId,
        accountId,
        previousAccount: existingAccount,
      });
    });

    it('should include maturityDate when provided on update', async () => {
      const bankAccountDto = { accountName: 'Updated Account', maturityDate: '2025-12-31' };
      const ownerUserId = 'user-123';
      const accountId = 'account-1';
      const existingAccount = { id: accountId, type: AccountType.BANK, subtype: 'CD', bankAccount: {} };

      let updateData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            findUnique: jest.fn().mockResolvedValue(existingAccount),
          },
          bankAccount: {
            update: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              updateData = data;
              return Promise.resolve({ accountId, accountName: 'Updated Account' });
            }),
          },
        };
        return await callback(tx);
      });

      await service.updateBankAccount(bankAccountDto as any, ownerUserId, accountId);

      expect(updateData.maturityDate).toBeInstanceOf(Date);
    });

    it('should throw NotFoundException when account not found', async () => {
      const bankAccountDto = { accountName: 'Updated Account' };
      const ownerUserId = 'user-123';
      const accountId = 'account-1';

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            findUnique: jest.fn().mockResolvedValue(null),
          },
          bankAccount: {
            update: jest.fn(),
          },
        };
        return await callback(tx);
      });

      await expect(service.updateBankAccount(bankAccountDto, ownerUserId, accountId)).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw BadRequestException when account is not a bank account', async () => {
      const bankAccountDto = { accountName: 'Updated Account' };
      const ownerUserId = 'user-123';
      const accountId = 'account-1';
      const existingAccount = { id: accountId, type: AccountType.LIABILITY };

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            findUnique: jest.fn().mockResolvedValue(existingAccount),
          },
          bankAccount: {
            update: jest.fn(),
          },
        };
        return await callback(tx);
      });

      await expect(service.updateBankAccount(bankAccountDto, ownerUserId, accountId)).rejects.toThrow(
        BadRequestException
      );
    });
  });
});
