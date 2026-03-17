import { Module, forwardRef } from '@nestjs/common';
import { AlertsController } from './alerts.controller';
import { AlertsService } from './services/alerts.service';
import { HighRiskHelper } from './helpers/high-risk.helper';
import { MediumRiskHelper } from './helpers/medium-risk.helper';
import { LowRiskHelper } from './helpers/low-risk.helper';
import { TransactionRiskAssessmentService } from './services/risk-assessment.service';
import { AccountHealthService } from './services/account-health.service';
import { AccountsModule } from 'src/accounts/accounts.module';

@Module({
  imports: [forwardRef(() => AccountsModule)],
  controllers: [AlertsController],
  providers: [
    AlertsService,
    HighRiskHelper,
    MediumRiskHelper,
    LowRiskHelper,
    TransactionRiskAssessmentService,
    AccountHealthService,
  ],
  exports: [
    AlertsService,
    HighRiskHelper,
    MediumRiskHelper,
    LowRiskHelper,
    TransactionRiskAssessmentService,
    AccountHealthService,
  ],
})
export class AlertsModule {}
