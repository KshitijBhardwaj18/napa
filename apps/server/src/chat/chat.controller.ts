import { RequestHint } from '@repo/shared-types/types';
import { Response } from 'express';
import { RequestUser } from 'src/auth/dto/request-user.dto';
import { ChatMessageDto, GetChatsQueryDto, UpdateChatDto } from './dto/chat-agent.dto';
import { ChatService } from './chat.service';
import { Body, Controller, Delete, Get, Param, Post, Put, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RequestHints } from 'src/common/decorators/request-hint.decorator';
import 'multer';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { CurrentOwnerId } from 'src/auth/decorators/current-owner-id.decorator';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { RequirePermissions } from 'src/auth/decorators/permissions.decorator';
import { DelegatePermissionLevel } from '@repo/db';

@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
@ApiBearerAuth()
@ApiTags('Chat')
@Controller('chats')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('confirmation-status')
  @ApiOperation({ summary: 'Get AI confirmation status' })
  getAIConfirmationStatus(@CurrentUser() user: RequestUser) {
    return this.chatService.getAIConfirmationStatus(user.id);
  }

  @Post('confirm')
  @ApiOperation({ summary: 'Confirm AI terms' })
  confirmAI(@CurrentUser() user: RequestUser, @RequestHints() location: RequestHint) {
    return this.chatService.confirmAI(user.id, location);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new chat' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  createChat(@CurrentUser() user: RequestUser) {
    return this.chatService.createChat(user?.id);
  }

  @Post(':chatId')
  @ApiOperation({ summary: 'Chat with the AI agent' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  async chat(
    @Body() body: ChatMessageDto,
    @Param('chatId') chatId: string,
    @CurrentUser() user: RequestUser,
    @RequestHints() requestHints: RequestHint,
    @CurrentOwnerId() ownerUserId: string,
    @Res() res: Response
  ) {
    return this.chatService.chat(chatId, ownerUserId, body.message, user, res, requestHints);
  }

  @Get(':chatId')
  @ApiOperation({ summary: 'Get chat' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  getChat(@Param('chatId') chatId: string, @CurrentUser() user: RequestUser) {
    return this.chatService.getChat(user.id, chatId);
  }

  @Get(':chatId/messages')
  @ApiOperation({ summary: 'Get chat with messages' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  getChatWithMessages(@Param('chatId') chatId: string, @CurrentUser() user: RequestUser) {
    return this.chatService.getChatWithMessages(user.id, chatId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all chats' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  getChats(@Query() query: GetChatsQueryDto, @CurrentUser() user: RequestUser) {
    return this.chatService.getChats(user.id, query);
  }

  @Delete(':chatId')
  @ApiOperation({ summary: 'Delete a chat' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  deleteChat(@Param('chatId') chatId: string, @CurrentUser() user: RequestUser) {
    return this.chatService.deleteChat(user.id, chatId);
  }

  @Put(':chatId')
  @ApiOperation({ summary: 'Update a chat' })
  @RequirePermissions({ minPermissionLevel: DelegatePermissionLevel.EDIT_ACCESS })
  updateChat(@Param('chatId') chatId: string, @Body() body: UpdateChatDto, @CurrentUser() user: RequestUser) {
    return this.chatService.updateChat(user.id, chatId, body);
  }
}
