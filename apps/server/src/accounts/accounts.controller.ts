import {
  PlaidService,
  AccountsService,
  BankAccountService,
  InvestmentPreTaxService,
  RealEstateService,
  LifeInsuranceService,
  LiabilityService,
  InvestmentService,
} from './services';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { DelegatePermissionLevel, UserRole } from '@repo/db';
import { CurrentOwnerId } from 'src/auth/decorators/current-owner-id.decorator';
import { CreateBankAccountDto, UpdateBankAccountDto } from './dto/create-bank.dto';
import { GetPlaidTokenQueryDto } from './dto/get-plaid-token.dto';
import { CreateInvestmentDto, UpdateInvestmentDto } from './dto/create-investment.dto';
import { CreateInvestmentPreTaxDto, UpdateInvestmentPreTaxDto } from './dto/create-investment-pre-tax.dto';
import { CreateLiabilityDto, UpdateLiabilityDto } from './dto/create-liability.dto';
import { CreateInsuranceDto, UpdateInsuranceDto } from './dto/create-insurance.dto';
import { CreateRealEstateDto, UpdateRealEstateDto } from './dto/create-real-estate.dto';
import { RequestUser } from 'src/auth/dto/request-user.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { RequestHint } from '@repo/shared-types/types';
import { RequestHints } from 'src/common/decorators/request-hint.decorator';

@Controller('accounts')
@ApiTags('Accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class AccountsController {
  constructor(
    private readonly plaidService: PlaidService,
    private readonly accountsService: AccountsService,
    private readonly bankAccountService: BankAccountService,
    private readonly investmentAccountService: InvestmentService,
    private readonly investmentPreTaxAccountService: InvestmentPreTaxService,
    private readonly liabilityAccountService: LiabilityService,
    private readonly lifeInsuranceAccountService: LifeInsuranceService,
    private readonly realEstateAccountService: RealEstateService
  ) {}

  @Get('/plaid/link-token')
  @RequirePermissions({ role: UserRole.PRIMARY })
  @ApiOperation({ summary: 'Create a Plaid link token' })
  async createLinkToken(@CurrentOwnerId() ownerUserId: string, @Query() getPlaidTokenQueryDto: GetPlaidTokenQueryDto) {
    return this.plaidService.createLinkToken(ownerUserId, getPlaidTokenQueryDto.products);
  }

  @Post('/plaid/exchange-public-token/:publicToken')
  @ApiOperation({ summary: 'Exchange a Plaid public token for an access token and sync accounts' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async exchangePublicToken(
    @CurrentOwnerId() ownerUserId: string,
    @Param('publicToken') publicToken: string,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.plaidService.exchangePublicToken(publicToken, ownerUserId, user.id, location);
  }

  @Get()
  @ApiOperation({ summary: 'Get all accounts' })
  async getAccounts(@CurrentOwnerId() ownerUserId: string) {
    return this.accountsService.getAccounts(ownerUserId);
  }

  @Delete('/:accountId')
  @ApiOperation({ summary: 'Delete an account' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async deleteAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Param('accountId') accountId: string,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.accountsService.deleteAccount(ownerUserId, accountId, user.id, location);
  }

  @Get('/:accountId')
  @ApiOperation({ summary: 'Get an account by ID' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.FULL_VIEW })
  async getAccount(@CurrentOwnerId() ownerUserId: string, @Param('accountId') accountId: string) {
    return this.accountsService.getAccountById(ownerUserId, accountId);
  }

  // Bank Account
  @Post('/bank')
  @ApiOperation({ summary: 'Create a bank account' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createBankAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Body() createBankAccountDto: CreateBankAccountDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.bankAccountService.createBankAccount(createBankAccountDto, ownerUserId, user.id, location);
  }

  @Put('/bank/:accountId')
  @ApiOperation({ summary: 'Update a bank account' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async updateBankAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Param('accountId') accountId: string,
    @Body() updateBankAccountDto: UpdateBankAccountDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.bankAccountService.updateBankAccount(updateBankAccountDto, ownerUserId, accountId, user.id, location);
  }

  // Investment Account
  @Post('/investment')
  @ApiOperation({ summary: 'Create an investment account' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createInvestmentAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Body() createInvestmentAccountDto: CreateInvestmentDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.investmentAccountService.createInvestmentAccount(
      createInvestmentAccountDto,
      ownerUserId,
      user.id,
      location
    );
  }

  @Put('/investment/:accountId')
  @ApiOperation({ summary: 'Update an investment account' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async updateInvestmentAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Param('accountId') accountId: string,
    @Body() updateInvestmentAccountDto: UpdateInvestmentDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.investmentAccountService.updateInvestmentAccount(
      updateInvestmentAccountDto,
      ownerUserId,
      accountId,
      user.id,
      location
    );
  }

  // Investment Pre-Tax Account
  @Post('/investment-pre-tax')
  @ApiOperation({ summary: 'Create an investment pre-tax account' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createInvestmentPreTaxAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Body() createInvestmentPreTaxAccountDto: CreateInvestmentPreTaxDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.investmentPreTaxAccountService.createInvestmentPreTaxAccount(
      createInvestmentPreTaxAccountDto,
      ownerUserId,
      user.id,
      location
    );
  }

  @Put('/investment-pre-tax/:accountId')
  @ApiOperation({ summary: 'Update an investment pre-tax account' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async updateInvestmentPreTaxAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Param('accountId') accountId: string,
    @Body() updateInvestmentPreTaxAccountDto: UpdateInvestmentPreTaxDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.investmentPreTaxAccountService.updateInvestmentPreTaxAccount(
      updateInvestmentPreTaxAccountDto,
      ownerUserId,
      accountId,
      user.id,
      location
    );
  }

  // Liability Account
  @Post('/liability')
  @ApiOperation({ summary: 'Create a liability account' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createLiabilityAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Body() createLiabilityAccountDto: CreateLiabilityDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.liabilityAccountService.createLiabilityAccount(
      createLiabilityAccountDto,
      ownerUserId,
      user.id,
      location
    );
  }

  @Put('/liability/:accountId')
  @ApiOperation({ summary: 'Update a liability account' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async updateLiabilityAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Param('accountId') accountId: string,
    @Body() updateLiabilityAccountDto: UpdateLiabilityDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.liabilityAccountService.updateLiabilityAccount(
      updateLiabilityAccountDto,
      ownerUserId,
      accountId,
      user.id,
      location
    );
  }

  // Life Insurance Account
  @Post('/life-insurance')
  @ApiOperation({ summary: 'Create a life insurance account' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createLifeInsuranceAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Body() createLifeInsuranceDto: CreateInsuranceDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.lifeInsuranceAccountService.createLifeInsuranceAccount(
      createLifeInsuranceDto,
      ownerUserId,
      user.id,
      location
    );
  }

  @Put('/life-insurance/:accountId')
  @ApiOperation({ summary: 'Update a life insurance account' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async updateLifeInsuranceAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Param('accountId') accountId: string,
    @Body() updateLifeInsuranceDto: UpdateInsuranceDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.lifeInsuranceAccountService.updateLifeInsuranceAccount(
      updateLifeInsuranceDto,
      ownerUserId,
      accountId,
      user.id,
      location
    );
  }

  // Real Estate Account
  @Post('/real-estate')
  @ApiOperation({ summary: 'Create a real estate account' })
  @RequirePermissions({ role: UserRole.PRIMARY })
  async createRealEstateAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Body() createRealEstateDto: CreateRealEstateDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.realEstateAccountService.createRealEstateAccount(createRealEstateDto, ownerUserId, user.id, location);
  }

  @Put('/real-estate/:accountId')
  @ApiOperation({ summary: 'Update a real estate account' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async updateRealEstateAccount(
    @CurrentOwnerId() ownerUserId: string,
    @Param('accountId') accountId: string,
    @Body() updateRealEstateDto: UpdateRealEstateDto,
    @CurrentUser() user: RequestUser,
    @RequestHints() location: RequestHint
  ) {
    return this.realEstateAccountService.updateRealEstateAccount(
      updateRealEstateDto,
      ownerUserId,
      accountId,
      user.id,
      location
    );
  }
}
