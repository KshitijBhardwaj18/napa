import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminUsersService } from '../services/users.service';
import { AdminUsersQueryDto } from '../dto/users-query.dto';
import { AdminUpdateUserDetailsDto, AdminUpdateSecurityDto, AdminUpdatePreferencesDto } from '../dto/update-user.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { CurrentAdmin } from '../../auth/decorators/current-admin.decorator';
import { RequestAdmin } from '../../auth/dto/request-admin.dto';
import { HelperService } from '../services/helper.service';

@Controller('admin/users')
@ApiTags('Users - Admin')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminUsersController {
  constructor(
    private readonly adminUsersService: AdminUsersService,
    private readonly helperService: HelperService
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all primary users for admin' })
  async findAll(@Query() query: AdminUsersQueryDto) {
    return this.adminUsersService.findAllPrimaryUsers(query);
  }

  @Get('delegates/:delegateId')
  @ApiOperation({ summary: 'Get details of a delegate for admin' })
  async findDelegate(@Param('delegateId') delegateId: string) {
    return this.adminUsersService.findDelegate(delegateId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a primary user for admin' })
  async findOne(@Param('id') id: string) {
    return this.adminUsersService.findPrimaryUser(id);
  }

  @Patch(':id/details')
  @ApiOperation({ summary: 'Update primary user details' })
  async updateUserDetails(
    @Param('id') id: string,
    @Body() dto: AdminUpdateUserDetailsDto,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    return this.adminUsersService.updateUserDetails(id, dto, admin);
  }

  @Patch(':id/security')
  @ApiOperation({ summary: 'Update primary user security settings' })
  async updateUserSecurity(
    @Param('id') id: string,
    @Body() dto: AdminUpdateSecurityDto,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    return this.adminUsersService.updateUserSecurity(id, dto, admin);
  }

  @Patch(':id/preferences')
  @ApiOperation({ summary: 'Update primary user notification preferences' })
  async updateUserPreferences(
    @Param('id') id: string,
    @Body() dto: AdminUpdatePreferencesDto,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    return this.adminUsersService.updateUserPreferences(id, dto, admin);
  }

  @Patch('delegates/:delegateId/details')
  @ApiOperation({ summary: 'Update delegate user details' })
  async updateDelegateDetails(
    @Param('delegateId') delegateId: string,
    @Body() dto: AdminUpdateUserDetailsDto,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    const userId = await this.helperService.getDelegateUserId(delegateId);
    return this.adminUsersService.updateUserDetails(userId, dto, admin);
  }

  @Patch('delegates/:delegateId/security')
  @ApiOperation({ summary: 'Update delegate security settings' })
  async updateDelegateSecurity(
    @Param('delegateId') delegateId: string,
    @Body() dto: AdminUpdateSecurityDto,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    const userId = await this.helperService.getDelegateUserId(delegateId);
    return this.adminUsersService.updateUserSecurity(userId, dto, admin);
  }

  @Patch('delegates/:delegateId/preferences')
  @ApiOperation({ summary: 'Update delegate notification preferences' })
  async updateDelegatePreferences(
    @Param('delegateId') delegateId: string,
    @Body() dto: AdminUpdatePreferencesDto,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    const userId = await this.helperService.getDelegateUserId(delegateId);
    return this.adminUsersService.updateUserPreferences(userId, dto, admin);
  }

  @Post('delegates/:delegateId/restore-account')
  @ApiOperation({ summary: 'Cancel account deletion for a delegate user' })
  async restoreDelegateAccount(@Param('delegateId') delegateId: string, @CurrentAdmin() admin: RequestAdmin) {
    const userId = await this.helperService.getDelegateUserId(delegateId);
    return this.adminUsersService.restoreUserAccount({ userId }, admin);
  }

  @Post('delegates/:delegateId/delete')
  @ApiOperation({ summary: 'Schedule account deletion for a delegate user' })
  async deleteDelegateAccount(@Param('delegateId') delegateId: string, @CurrentAdmin() admin: RequestAdmin) {
    const userId = await this.helperService.getDelegateUserId(delegateId);
    return this.adminUsersService.deleteUserAccount({ userId }, admin);
  }

  @Post(':id/restore-account')
  @ApiOperation({ summary: 'Cancel account deletion for a primary user' })
  async restoreUserAccount(@Param('id') id: string, @CurrentAdmin() admin: RequestAdmin) {
    return this.adminUsersService.restoreUserAccount({ userId: id }, admin);
  }

  @Post(':id/delete')
  @ApiOperation({ summary: 'Schedule account deletion for a primary user' })
  async deleteUserAccount(@Param('id') id: string, @CurrentAdmin() admin: RequestAdmin) {
    return this.adminUsersService.deleteUserAccount({ userId: id }, admin);
  }

  @Get(':id/audit-logs')
  @ApiOperation({ summary: 'Get audit logs for a primary user (including delegate actions)' })
  async getAuditLogsForPrimaryUser(@Param('id') id: string, @Query() query: AdminUsersQueryDto) {
    return this.adminUsersService.getAuditLogsForPrimaryUser(id, query);
  }
}
