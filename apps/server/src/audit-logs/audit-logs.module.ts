import { Global, Module } from '@nestjs/common';
import { AuditLogsService } from './audit-logs.service';
import { AuditLogsListener } from './audit-logs.listener';

@Global()
@Module({
  providers: [AuditLogsService, AuditLogsListener],
  exports: [AuditLogsService],
})
export class AuditLogsModule {}
