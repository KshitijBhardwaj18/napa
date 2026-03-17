import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserRole, PlaidItemStatus, UserDeletionStatus } from '@repo/db';
import { SnapshotService } from 'src/accounts/services/snapshot.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { SyncTransactionsService } from 'src/transactions/services/sync-transactions.service';
import { PlaidService } from 'src/accounts/services/plaid.service';
import { S3Service } from 'src/aws/services/s3.service';
import { ReportsService } from 'src/reports/services/reports.service';
import { PdfGeneratorService } from 'src/reports/services/pdf-generator.service';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { ReportReadyPayload } from 'src/notifications/helpers/notification-payloads';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly snapshotService: SnapshotService,
    private readonly plaidService: PlaidService,
    private readonly syncTransactionsService: SyncTransactionsService,
    private readonly s3Service: S3Service,
    private readonly reportsService: ReportsService,
    private readonly pdfGeneratorService: PdfGeneratorService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  @Cron(CronExpression.EVERY_WEEK, { timeZone: 'America/New_York' })
  async createSnapshotOfAllUserAccounts() {
    this.logger.log('Creating snapshot of all user accounts');
    const users = await this.prisma.user.findMany({
      where: {
        userAuth: {
          isVerified: true,
          role: UserRole.PRIMARY,
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    });

    this.logger.log(`Found ${users.length} users to create snapshots for`);
    let totalSnapshotsCreated = 0;
    let totalSnapshotsFailed = 0;

    for (const user of users) {
      this.logger.log(`Creating snapshot for user ${user.id} (${user.firstName} ${user.lastName})`);
      const allUserAccounts = await this.prisma.account.findMany({
        where: {
          userId: user.id,
        },
        include: {
          bankAccount: true,
          investmentAccount: true,
          investmentPreTaxAccount: true,
          liabilityAccount: true,
          lifeInsuranceAccount: true,
          realEstateAccount: true,
          plaidAccount: true,
        },
      });
      this.logger.log(
        `Found ${allUserAccounts.length} accounts for user ${user.id} (${user.firstName} ${user.lastName})`
      );
      for (const account of allUserAccounts) {
        this.logger.log(`Creating snapshot for account ${account.id} ${account.type} ${account.subtype}`);
        try {
          await this.snapshotService.createSnapshotOfAccount(account);
          totalSnapshotsCreated++;
        } catch (error) {
          this.logger.error(
            `Error creating snapshot for account ${account.id} ${account.type} ${account.subtype}`,
            error
          );
          totalSnapshotsFailed++;
        }
      }
      this.logger.log(`All snapshots created for user ${user.id} (${user.firstName} ${user.lastName})`);
    }
    this.logger.log('All snapshots created');

    const summary = {
      success: totalSnapshotsFailed === 0,
      usersProcessed: users.length,
      totalSnapshotsCreated,
      totalSnapshotsFailed,
      message: `All snapshots created: ${totalSnapshotsCreated} successful, ${totalSnapshotsFailed} failed`,
    };
    return summary;
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM, { timeZone: 'America/New_York' })
  async syncTransactionsForAllUsers() {
    this.logger.log('Starting daily transaction sync for all users');

    const users = await this.prisma.user.findMany({
      where: {
        plaidItems: {
          some: {
            status: PlaidItemStatus.ACTIVE,
          },
        },
        userAuth: {
          isVerified: true,
          role: UserRole.PRIMARY,
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    });

    this.logger.log(`Found ${users.length} users with active PlaidItems to sync`);

    let usersSuccessful = 0;
    let usersFailed = 0;
    let totalTransactionsSynced = 0;

    for (const user of users) {
      this.logger.log(`Syncing transactions for user ${user.id} (${user.firstName} ${user.lastName})`);

      try {
        const result = await this.syncTransactionsService.syncTransactionsForUser({
          userId: user.id,
        });

        usersSuccessful++;
        totalTransactionsSynced += result.totalTransactionsSynced || 0;

        this.logger.log(
          `Successfully synced transactions for user ${user.id}: ${result.totalTransactionsSynced || 0} total transactions`
        );
      } catch (error) {
        usersFailed++;
        this.logger.error(
          `Failed to sync transactions for user ${user.id} (${user.firstName} ${user.lastName})`,
          error
        );
      }
    }

    const summary = {
      success: usersFailed === 0,
      usersProcessed: users.length,
      usersSuccessful,
      usersFailed,
      totalTransactionsSynced,
      message: `Daily transaction sync completed: ${usersSuccessful} successful, ${usersFailed} failed`,
    };

    this.logger.log(
      `Daily transaction sync completed: ${usersSuccessful}/${users.length} users successful, ${totalTransactionsSynced} total transactions synced`
    );

    return summary;
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM, { timeZone: 'America/New_York' })
  async syncAccountsForAllUsers() {
    this.logger.log('Starting daily Plaid account sync for all users');

    const plaidItems = await this.prisma.plaidItem.findMany({
      where: {
        status: PlaidItemStatus.ACTIVE,
        user: {
          userAuth: {
            isVerified: true,
            role: UserRole.PRIMARY,
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    this.logger.log(
      `Found ${plaidItems.length} active Plaid items belonging to verified primary users to sync accounts for`
    );

    let itemsSuccessful = 0;
    let itemsFailed = 0;

    for (const plaidItem of plaidItems) {
      const user = plaidItem.user;
      this.logger.log(
        `Syncing accounts for PlaidItem ${plaidItem.id} (${plaidItem.institutionName}) for user ${user.id} (${user.firstName} ${user.lastName})`
      );

      try {
        await this.plaidService.syncAccounts({ plaidItem, skipTransactionSync: true });
        itemsSuccessful++;
      } catch (error) {
        itemsFailed++;
        this.logger.error(
          `Failed to sync accounts for PlaidItem ${plaidItem.id} for user ${user.id} (${user.firstName} ${user.lastName})`,
          error
        );
      }
    }

    const summary = {
      success: itemsFailed === 0,
      itemsProcessed: plaidItems.length,
      itemsSuccessful,
      itemsFailed,
      message: `Daily account sync completed: ${itemsSuccessful} successful, ${itemsFailed} failed`,
    };

    this.logger.log(`Daily account sync completed: ${itemsSuccessful}/${plaidItems.length} Plaid items successful`);

    return summary;
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM, { timeZone: 'America/New_York' })
  async deleteExpiredUsers() {
    this.logger.log('Starting scheduled deletion of users with expired deletion requests');

    const now = new Date();

    const deletionRequests = await this.prisma.userDeletionRequest.findMany({
      where: {
        status: UserDeletionStatus.PENDING,
        deleteAfter: {
          lte: now,
        },
      },
    });

    this.logger.log(`Found ${deletionRequests.length} users to permanently delete`);

    for (const request of deletionRequests) {
      try {
        await this.prisma.$transaction(async (tx) => {
          await tx.user.delete({
            where: {
              id: request.userId,
            },
          });

          await tx.userDeletionRequest.update({
            where: { userId: request.userId },
            data: {
              status: UserDeletionStatus.DELETED,
              deletedAt: new Date(),
            },
          });
        });

        this.logger.log(`Successfully deleted user ${request.userId}`);
      } catch (error) {
        this.logger.error(`Failed to delete user ${request.userId}`, error);
      }
    }
  }

  @Cron('50 23 28-31 * *', { timeZone: 'America/New_York' })
  async generateMonthlyReports() {
    // Only run if it's actually the last day of the month (since 28-31 covers multiple days).
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    if (tomorrow.getDate() !== 1) {
      return; // Not the last day of the month
    }

    this.logger.log('Starting monthly report generation for all users');

    const users = await this.prisma.user.findMany({
      where: {
        userAuth: {
          isVerified: true,
          role: UserRole.PRIMARY,
        },
      },
      select: { id: true, firstName: true, lastName: true },
    });

    this.logger.log(`Found ${users.length} users to generate reports for`);

    const now = new Date();
    const reportMonth = now.toLocaleString('en-US', { month: 'long' });
    const reportYear = now.getFullYear();

    const reportDate = new Date();
    const monthStart = new Date(reportYear, now.getMonth(), 1);
    const monthEnd = new Date(reportYear, now.getMonth() + 1, 0);

    let successCount = 0;
    let failCount = 0;

    for (const user of users) {
      try {
        this.logger.log(`Generating report for user ${user.id} (${user.firstName} ${user.lastName})`);

        const reportData = await this.reportsService.generateReportData(user.id, {
          from: monthStart,
          to: monthEnd,
        });

        const pdfBuffer = this.pdfGeneratorService.generate(reportData);

        const folderName = `financial-reports/${user.id}`;

        const timestamp = reportDate.toISOString().replace(/[:.]/g, '-');
        const fileName = `${reportYear}-${reportMonth}-${timestamp}.pdf`;

        const file = {
          buffer: pdfBuffer,
          mimetype: 'application/pdf',
          originalname: fileName,
        } as Express.Multer.File;

        const s3Result = await this.s3Service.uploadFile(file, folderName, fileName);

        await this.prisma.financialReport.create({
          data: {
            userId: user.id,
            reportDate,
            s3Key: s3Result.key,
            s3Url: s3Result.url,
          },
        });

        successCount++;
      } catch (error) {
        this.logger.error(
          `Failed to generate report for user ${user.id}: ${error instanceof Error ? error.message : error}`
        );
        failCount++;
      }
    }

    this.logger.log(`Monthly report generation completed. Success: ${successCount}, Failed: ${failCount}`);
  }

  @Cron('0 8 1 * *', { timeZone: 'America/New_York' })
  async dispatchMonthlyReportNotifications() {
    this.logger.log('Starting monthly report dispatch notifications');

    const users = await this.prisma.user.findMany({
      where: {
        userAuth: {
          isVerified: true,
          role: UserRole.PRIMARY,
        },
      },
      select: { id: true },
    });

    const previousMonthDate = new Date();
    previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);

    const reportMonthDate = previousMonthDate;

    const reportMonth = reportMonthDate.toLocaleString('en-US', { month: 'long' });
    const reportYear = reportMonthDate.getFullYear();

    for (const user of users) {
      const payload: ReportReadyPayload = {
        userId: user.id,
        reportMonth,
        reportYear,
      };

      this.eventEmitter.emit(NotificationEvents.REPORT_READY, payload);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    this.logger.log(`Dispatched report notifications events for ${users.length} users`);
  }
}
