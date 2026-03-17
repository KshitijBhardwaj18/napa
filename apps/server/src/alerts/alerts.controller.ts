import { AlertsService } from './services/alerts.service';
import { RequestHint } from '@repo/shared-types/types';
import { RequestHints } from 'src/common/decorators/request-hint.decorator';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { DelegatePermissionLevel } from '@repo/db';
import { CurrentOwnerId } from 'src/auth/decorators/current-owner-id.decorator';
import { ResolveAlertDto } from './dto/resolve-alert.dto';
import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetAlertsDto } from './dto/get-alerts.dto';
import { RequestUser } from 'src/auth/dto/request-user.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('alerts')
@ApiTags('Alerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  @ApiOperation({ summary: 'Get alerts for a user' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getAlerts(@CurrentOwnerId() ownerUserId: string, @Query() getAlertsDto: GetAlertsDto) {
    return this.alertsService.getAlerts(ownerUserId, getAlertsDto);
  }

  @Get('/transaction/:transactionId')
  @ApiOperation({ summary: 'Get transaction alerts for a transaction' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getTransactionAlertsByTransactionId(
    @CurrentOwnerId() ownerUserId: string,
    @Param('transactionId') transactionId: string
  ) {
    return this.alertsService.getTransactionAlertsByTransactionId(ownerUserId, transactionId);
  }

  @Get('/metrics')
  @ApiOperation({ summary: 'Get alerts metrics for a user' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.LIMITED_VIEW })
  async getAlertsMetrics(@CurrentOwnerId() ownerUserId: string) {
    return this.alertsService.getAlertsMetrics(ownerUserId);
  }

  @Get('/account')
  @ApiOperation({ summary: 'Get account alerts for a user' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getAccountAlerts(@CurrentOwnerId() ownerUserId: string) {
    return this.alertsService.getAccountAlerts(ownerUserId);
  }

  @Get('/account/:accountId')
  @ApiOperation({ summary: 'Get account alerts for an account' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getAccountAlertsByAccountId(@CurrentOwnerId() ownerUserId: string, @Param('accountId') accountId: string) {
    return this.alertsService.getAccountAlertsByAccountId(ownerUserId, accountId);
  }

  @Post(':alertId/resolve')
  @ApiOperation({ summary: 'Resolve an alert' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async resolveAlert(
    @CurrentOwnerId() ownerUserId: string,
    @Param('alertId') alertId: string,
    @Body() resolveAlertDto: ResolveAlertDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.alertsService.resolveAlert(ownerUserId, alertId, resolveAlertDto, user.id, location);
  }

  @Post(':alertId/reopen')
  @ApiOperation({ summary: 'Reopen an resolved alert' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async reopenResolvedAlert(
    @CurrentOwnerId() ownerUserId: string,
    @Param('alertId') alertId: string,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.alertsService.reopenResolvedAlert(ownerUserId, alertId, user.id, location);
  }
}
