import { Module } from '@nestjs/common';
import { AccountsModule } from 'src/accounts/accounts.module';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { SchedulerService } from './scheduler.service';
import { SchedulerController } from './scheduler.controller';
import { AwsModule } from 'src/aws/aws.module';
import { ReportsModule } from 'src/reports/reports.module';

@Module({
  imports: [AccountsModule, TransactionsModule, AwsModule, ReportsModule],
  controllers: [SchedulerController],
  providers: [SchedulerService],
  exports: [SchedulerService],
})
export class SchedulerModule {}
