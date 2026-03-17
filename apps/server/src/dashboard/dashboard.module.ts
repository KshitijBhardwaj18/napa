import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { InflowOutflowService } from './services/inflow-outflow.service';
import { DashboardHelperService } from './services/dashboard-helper.service';
import { NetWorthTrendService } from './services/networth-trend.service';

@Module({
  imports: [],
  controllers: [DashboardController],
  providers: [InflowOutflowService, NetWorthTrendService, DashboardHelperService],
  exports: [InflowOutflowService, NetWorthTrendService],
})
export class DashboardModule {}
