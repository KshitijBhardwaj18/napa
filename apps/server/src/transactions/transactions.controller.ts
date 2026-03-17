import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { SyncTransactionsService } from './services/sync-transactions.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { Controller, Get, Post, Query, UseGuards, Body } from '@nestjs/common';
import { CurrentOwnerId } from 'src/auth/decorators/current-owner-id.decorator';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { DelegatePermissionLevel, UserRole } from '@repo/db';
import { GetTransactionsDto } from './dto/get-transactions.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionsCrudService } from './services/crud.service';

@Controller('transactions')
@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class TransactionsController {
  constructor(
    private readonly syncTransactionsService: SyncTransactionsService,
    private readonly transactionsCrudService: TransactionsCrudService
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new transaction' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async createTransaction(@CurrentOwnerId() ownerUserId: string, @Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionsCrudService.createTransaction(ownerUserId, createTransactionDto);
  }

  @Post('sync')
  @ApiOperation({ summary: 'Sync transactions for a user' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async syncTransactions(@CurrentOwnerId() ownerUserId: string) {
    return this.syncTransactionsService.syncTransactionsForUser({ userId: ownerUserId });
  }

  @Get()
  @ApiOperation({ summary: 'Get transactions for a user' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getTransactions(@CurrentOwnerId() ownerUserId: string, @Query() getTransactionsDto: GetTransactionsDto) {
    return this.transactionsCrudService.getTransactions(ownerUserId, getTransactionsDto);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get categories for a user' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getCategories(@CurrentOwnerId() ownerUserId: string) {
    return this.transactionsCrudService.getCategories(ownerUserId);
  }
}
