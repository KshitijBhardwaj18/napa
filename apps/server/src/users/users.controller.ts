import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { RequestUser } from 'src/auth/dto/request-user.dto';
import { UserPreferencesService } from './services/user-preferences.service';
import { UpdateUserPreferencesDto } from './dto/user-preferences.dto';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { UserDocumentsService } from './services/user-documents.service';
import { RequestHint } from '@repo/shared-types/types';
import { RequestHints } from 'src/common/decorators/request-hint.decorator';

@ApiTags('User')
@Controller('user')
@UseGuards(JwtAuthGuard, AccountContextGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(
    private readonly userPreferencesService: UserPreferencesService,
    private readonly userDocumentsService: UserDocumentsService
  ) {}

  @Get('preferences')
  @ApiOperation({ summary: 'Get user preferences' })
  async getUserPreferences(@CurrentUser() user: RequestUser) {
    return this.userPreferencesService.getPreferences(user.id);
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update user preferences' })
  async updateUserPreferences(@CurrentUser() user: RequestUser, @Body() data: UpdateUserPreferencesDto) {
    return this.userPreferencesService.updatePreferences(user.id, data);
  }

  @Post('documents/accept')
  @ApiOperation({ summary: 'Accept documents' })
  async acceptDocuments(@CurrentUser() user: RequestUser, @RequestHints() location: RequestHint) {
    return this.userDocumentsService.acceptDocuments(user.id, location);
  }

  @Get('documents/status')
  @ApiOperation({ summary: 'Get documents status' })
  async getDocumentsStatus(@CurrentUser() user: RequestUser) {
    return this.userDocumentsService.getDocumentsStatus(user.id);
  }
}
