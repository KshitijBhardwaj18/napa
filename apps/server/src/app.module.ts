import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { SettingsModule } from './settings/settings.module';
import { AppService } from './app.service';
import { LoggerModule } from 'nestjs-pino';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { DelegateModule } from './delegate/delegate.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { SseModule } from './sse/sse.module';
import { AccountsModule } from './accounts/accounts.module';
import { ResourcesModule } from './resources/resources.module';
import { TransactionsModule } from './transactions/transactions.module';
import { AlertsModule } from './alerts/alerts.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ChatModule } from './chat/chat.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerModule } from './scheduler/scheduler.module';
import { DocumentsModule } from './documents/documents.module';
import { UsersModule } from './users/users.module';
import { AdminModule } from './admin/admin.module';
import { ReportsModule } from './reports/reports.module';
import { NotificationModule } from './notifications/notification.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          targets: [
            {
              target: 'pino-pretty',
              options: {
                colorize: true,
                singleLine: false,
                translateTime: 'yyyy-mm-dd HH:MM:ss.l',
                hideObject: true,
                ignore: 'pid,hostname',
                messageFormat: '[{req.id}] {req.method} {req.url} - {msg}  {res.statusCode} {responseTime}',
              },
            },
          ],
        },
        redact: ['req.headers', 'res.headers'],
        level: 'debug',
      },
    }),
    SettingsModule,
    AuthModule,
    PrismaModule,
    DelegateModule,
    SseModule,
    AccountsModule,
    ResourcesModule,
    TransactionsModule,
    AlertsModule,
    DashboardModule,
    ChatModule,
    SchedulerModule,
    DocumentsModule,
    UsersModule,
    AdminModule,
    AuditLogsModule,
    ReportsModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
