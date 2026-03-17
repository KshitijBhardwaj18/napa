import { AccountsController } from './accounts.controller';
import { Module, forwardRef } from '@nestjs/common';
import {
  BankAccountService,
  HelperService,
  InvestmentService,
  LiabilityService,
  RealEstateService,
  LifeInsuranceService,
  InvestmentPreTaxService,
  PlaidService,
  AccountsService,
  SnapshotService,
} from './services';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { AlertsModule } from 'src/alerts/alerts.module';
@Module({
  imports: [forwardRef(() => TransactionsModule), AlertsModule],
  controllers: [AccountsController],
  providers: [
    PlaidService,
    AccountsService,
    HelperService,
    BankAccountService,
    InvestmentService,
    LiabilityService,
    RealEstateService,
    LifeInsuranceService,
    InvestmentPreTaxService,
    SnapshotService,
  ],
  exports: [
    PlaidService,
    AccountsService,
    HelperService,
    BankAccountService,
    InvestmentService,
    LiabilityService,
    RealEstateService,
    LifeInsuranceService,
    InvestmentPreTaxService,
    SnapshotService,
  ],
})
export class AccountsModule {}
