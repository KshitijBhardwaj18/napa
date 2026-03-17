import { Module } from '@nestjs/common';
import { AdminUsersController } from './controllers/users.controller';
import { AdminUsersService } from './services/users.service';
import { HelperService } from './services/helper.service';
import { AdminAdminUsersController } from './controllers/admin-users.controller';
import { AdminAdminUsersService } from './services/admin-users.service';
import { AdminAuditLogsController } from './controllers/admin-audit-logs.controller';
import { AdminAuditLogsService } from './services/admin-audit-logs.service';

@Module({
  controllers: [AdminUsersController, AdminAdminUsersController, AdminAuditLogsController],
  providers: [AdminUsersService, AdminAdminUsersService, HelperService, AdminAuditLogsService],
  exports: [AdminAuditLogsService],
})
export class AdminModule {}
