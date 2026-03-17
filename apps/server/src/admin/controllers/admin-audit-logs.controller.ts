import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { AdminAuditLogsService } from '../services/admin-audit-logs.service';
import { AuditLogsQueryDto } from 'src/settings/dto/audit-logs-query.dto';

@Controller('admin/audit-logs')
@ApiTags('Audit Logs - Admin')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminAuditLogsController {
  constructor(private readonly adminAuditLogsService: AdminAuditLogsService) {}

  @Get()
  @ApiOperation({ summary: 'Get audit logs for admin actions across the platform' })
  async getAdminAuditLogs(@Query() query: AuditLogsQueryDto) {
    return this.adminAuditLogsService.getAdminAuditLogs(query);
  }
}
