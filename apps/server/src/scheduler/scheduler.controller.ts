import { Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SchedulerService } from './scheduler.service';
import { UserRole } from '@repo/db';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';

@Controller('scheduler')
@ApiTags('Scheduler')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class SchedulerController {
  constructor(private readonly schedulerService: SchedulerService) {}

  @Post('/snapshot')
  @ApiOperation({ summary: 'Create a snapshot of all accounts' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createSnapshot() {
    return this.schedulerService.createSnapshotOfAllUserAccounts();
  }

  @Post('/sync-transactions')
  @ApiOperation({ summary: 'Sync transactions for all users' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async syncTransactions() {
    return this.schedulerService.syncTransactionsForAllUsers();
  }

  @Post('/sync-accounts')
  @ApiOperation({ summary: 'Sync accounts for all users' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async syncAccounts() {
    return this.schedulerService.syncAccountsForAllUsers();
  }
}
