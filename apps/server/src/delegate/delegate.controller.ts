import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { RequestHint } from '@repo/shared-types/types';
import { RequestHints } from 'src/common/decorators/request-hint.decorator';
import { CreateDelegateDto, UpdateDelegateDto } from './dto/create-delegate.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CommonDelegateService, CrudService } from './services';
import { InviteService } from './services/invite.service';
import { CreateProfileDto } from './dto/register-delegate.dto';
import { CreateMFADto, CreatePasswordDto, VerifyMFADto } from 'src/auth/dto/auth.dto';
import { Public } from 'src/auth/decorators/public.decorator';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { CurrentOwnerId } from 'src/auth/decorators/current-owner-id.decorator';
import { DelegatePermissionLevel, UserRole } from '@repo/db';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { CurrentAccount } from 'src/auth/decorators/current-account.decorator';
import { RequestAuthContext, RequestUser } from 'src/auth/dto/request-user.dto';
import { CheckDuplicateDto } from './dto/check-duplicate.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('delegates')
@ApiTags('Delegate')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class DelegateController {
  constructor(
    private readonly crudService: CrudService,
    private readonly inviteService: InviteService,
    private readonly commonDelegateService: CommonDelegateService
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all delegates' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  getAllDelegates(@CurrentOwnerId() ownerUserId: string) {
    return this.crudService.getAllDelegates(ownerUserId);
  }

  @Post('check-duplicate')
  @ApiOperation({ summary: 'Check if delegate email or phone number is already in use' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async checkDuplicate(@Body() checkDuplicateDto: CheckDuplicateDto, @CurrentAccount() account: RequestAuthContext) {
    return this.commonDelegateService.ensureNoDuplicateDelegate({
      email: checkDuplicateDto.email,
      phoneNumber: checkDuplicateDto.phoneNumber,
      ownerUserId: account.ownerUserId,
      notDelegateId: checkDuplicateDto.delegateId,
    });
  }

  @Post()
  @ApiOperation({ summary: 'Create delegate' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createDelegate(
    @Body() createDelegateDto: CreateDelegateDto,
    @CurrentAccount() account: RequestAuthContext,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    await this.crudService.createDelegate(createDelegateDto, account.ownerUserId, user.id, location);
  }

  @Put(':delegateId')
  @ApiOperation({ summary: 'Update delegate' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async updateDelegate(
    @Param('delegateId') delegateId: string,
    @Body() updateDelegateDto: UpdateDelegateDto,
    @CurrentAccount() account: RequestAuthContext,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    await this.crudService.updateDelegate(delegateId, account.ownerUserId, updateDelegateDto, user.id, location);
  }

  @Delete(':delegateId')
  @ApiOperation({ summary: 'Revoke delegate' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async revokeDelegate(
    @Param('delegateId') delegateId: string,
    @CurrentAccount() account: RequestAuthContext,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    await this.crudService.revokeDelegate(delegateId, account.ownerUserId, user.id, location);
  }

  @Get('invite/:token')
  @Public()
  @ApiOperation({ summary: 'Check if invite code is valid' })
  inviteDelegate(@Param('token') token: string) {
    return this.inviteService.isInviteCodeValid(token);
  }

  @Post('profile')
  @Public()
  @ApiOperation({ summary: 'Create profile' })
  createProfile(@Body() createProfileDto: CreateProfileDto) {
    return this.inviteService.createProfile(createProfileDto);
  }

  @Post('password')
  @Public()
  @ApiOperation({ summary: 'Create password' })
  createPassword(@Body() createPasswordDto: CreatePasswordDto) {
    return this.inviteService.createPassword(createPasswordDto);
  }

  @Post('mfa')
  @Public()
  @ApiOperation({ summary: 'Create MFA' })
  createMfa(@Body() createMfaDto: CreateMFADto) {
    return this.inviteService.createMfa(createMfaDto);
  }

  @Post('mfa/verify')
  @Public()
  @ApiOperation({ summary: 'Verify MFA' })
  verifyMFA(@Body() verifyMfaDto: VerifyMFADto) {
    return this.inviteService.verifyMfa(verifyMfaDto);
  }
}
