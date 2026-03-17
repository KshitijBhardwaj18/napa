import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ReportsService } from './services/reports.service';
import { PdfGeneratorService } from './services/pdf-generator.service';

import { AccountsModule } from '../accounts/accounts.module';
import { DelegateModule } from '../delegate/delegate.module';
import { DashboardModule } from '../dashboard/dashboard.module';

@Module({
  imports: [AccountsModule, DelegateModule, DashboardModule],
  controllers: [ReportsController],
  providers: [ReportsService, PdfGeneratorService],
  exports: [ReportsService, PdfGeneratorService],
})
export class ReportsModule {}
