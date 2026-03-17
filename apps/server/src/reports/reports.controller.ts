import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { CurrentOwnerId } from 'src/auth/decorators/current-owner-id.decorator';
import { DelegatePermissionLevel } from '@repo/db';
import { ReportsService } from './services/reports.service';
import { PdfGeneratorService } from './services/pdf-generator.service';

@Controller('reports')
@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly pdfGeneratorService: PdfGeneratorService
  ) {}

  @Get('pdf')
  @ApiOperation({ summary: 'Download financial report as PDF' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async downloadPdf(@CurrentOwnerId() ownerUserId: string, @Res() res: Response) {
    return this.reportsService.downloadPdf(ownerUserId, res);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get list of available historical financial reports' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getReportHistory(@CurrentOwnerId() ownerUserId: string) {
    return this.reportsService.getReportHistory(ownerUserId);
  }
}
