import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { InflowOutflowService } from './services/inflow-outflow.service';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { CurrentOwnerId } from 'src/auth/decorators/current-owner-id.decorator';
import { DelegatePermissionLevel } from '@repo/db';
import { PeriodQueryDto } from './dto/period-query.dto';
import { NetWorthTrendService } from './services/networth-trend.service';

@Controller('dashboard')
@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class DashboardController {
  constructor(
    private readonly inflowOutflowService: InflowOutflowService,
    private readonly netWorthTrendService: NetWorthTrendService
  ) {}

  @Get('inflow-outflow')
  @ApiOperation({ summary: 'Get inflow and outflow for a user' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getInflowOutflow(@CurrentOwnerId() ownerUserId: string, @Query() inflowOutflowQueryDto: PeriodQueryDto) {
    return this.inflowOutflowService.getInflowOutflow(ownerUserId, inflowOutflowQueryDto);
  }

  @Get('net-worth-trend')
  @ApiOperation({ summary: 'Get net worth trend for a user' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  getNetWorthTrend(@CurrentOwnerId() ownerUserId: string, @Query() netWorthTrendQueryDto: PeriodQueryDto) {
    return this.netWorthTrendService.getNetWorthTrend(ownerUserId, netWorthTrendQueryDto);
  }
}
