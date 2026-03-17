import { RequestHint } from '@repo/shared-types/types';
import { isToolUIPart, LanguageModel, UIMessage } from 'ai';
import { Response } from 'express';
import { RequestUser } from 'src/auth/dto/request-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { GetChatsQueryDto, MessageDto, UpdateChatDto } from './dto/chat-agent.dto';
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  convertToModelMessages,
  createUIMessageStream,
  pipeUIMessageStreamToResponse,
  generateText,
  smoothStream,
  stepCountIs,
  streamText,
} from 'ai';
import { fallbackPrompts } from 'src/chat/prompts';
import { convertToUIMessages } from './dto/db-message.dto';
import { getTemporalContextPrompt } from './prompts/dynamic-prompts';
import { InputJsonValue } from '@repo/db/generated/prisma/runtime/library';
import { config } from 'src/common/config';
import { Prisma } from '@repo/db';
import { ToolsService } from './tools.service';
import { createOpenAICompatible, OpenAICompatibleProvider } from '@ai-sdk/openai-compatible';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditLogCategory } from '@repo/db';
@Injectable()
export class ChatService {
  private readonly model: LanguageModel;
  private readonly openaiCompatible: OpenAICompatibleProvider;
  private readonly MAX_TURNS = 3;
  constructor(
    private readonly prisma: PrismaService,
    private readonly toolsService: ToolsService,
    private readonly eventEmitter: EventEmitter2
  ) {
    this.openaiCompatible = createOpenAICompatible({
      baseURL: config.aiModel.url,
      name: config.aiModel.name,
      includeUsage: true,
      supportsStructuredOutputs: true,
    });
    this.model = this.openaiCompatible(config.aiModel.name);
  }

  private stripToolParts(messages: UIMessage[]): UIMessage[] {
    return messages
      .map((message) => {
        if (!message.parts) return message;

        const cleanedParts = message.parts.filter((part) => !isToolUIPart(part));

        return {
          ...message,
          parts: cleanedParts,
        };
      })
      .filter((message) => message.role !== 'assistant' || (message.parts && message.parts.length > 0));
  }

  private trimUIMessages(uiMessages: UIMessage[]) {
    const filtered = this.stripToolParts(uiMessages);
    const maxMessages = this.MAX_TURNS * 2;
    return filtered.slice(-maxMessages);
  }

  private constructSystemPrompt({ user, requestHints }: { user?: RequestUser; requestHints?: RequestHint }) {
    let systemPrompt = fallbackPrompts.getChatAgentPrompt();
    const temporalContextPrompt = getTemporalContextPrompt(requestHints);

    systemPrompt += temporalContextPrompt;

    if (user) {
      const { name, email } = user;
      const userInfoParts: string[] = [];

      if (name) userInfoParts.push(`Name: ${name}`);
      if (email) userInfoParts.push(`Email: ${email}`);

      if (userInfoParts.length > 0) {
        systemPrompt += `\n\n### User Information\n${userInfoParts.join('\n')}`;
      }
    }
    return systemPrompt;
  }

  async createChat(userId: string) {
    const userMetadata = await this.prisma.userMetadata.findUnique({
      where: { userId },
    });

    if (!userMetadata?.hasAcceptedAITerms) {
      throw new ForbiddenException('Accept AI terms to chat with AI');
    }
    const existingChat = await this.prisma.chat.findFirst({
      where: {
        userId,
      },
      include: {
        chatMessages: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    if (existingChat && existingChat.chatMessages.length === 0) {
      return existingChat;
    }
    return await this.prisma.$transaction(async (tx) => {
      const chat = await tx.chat.create({
        data: {
          userId,
        },
      });
      return chat;
    });
  }

  async chat(
    chatId: string,
    ownerUserId: string,
    message: MessageDto,
    user: RequestUser,
    res: Response,
    requestHints?: RequestHint
  ) {
    const chat = await this.getChatWithMessages(user.id, chatId);
    if (chat.userId !== user.id) {
      throw new NotFoundException('Chat not found');
    }
    if (chat.chatMessages.length === 0 && chat.title === 'New Chat') {
      await this.generateAndChangeTitle(message, chatId);
    }

    const uiMessages = [...convertToUIMessages(chat.chatMessages), message];
    const trimmedUiMessages = this.trimUIMessages(uiMessages);

    await this.prisma.chatMessage.create({
      data: {
        chatId,
        role: message.role,
        parts: message.parts,
        attachments: message.attachments,
      },
    });

    const systemPrompt = this.constructSystemPrompt({ user, requestHints });

    pipeUIMessageStreamToResponse({
      response: res,
      stream: createUIMessageStream({
        execute: async ({ writer }) => {
          const result = streamText({
            model: this.model,
            system: systemPrompt,
            messages: await convertToModelMessages(trimmedUiMessages),
            tools: {
              ...this.toolsService.getTools(ownerUserId, user.id),
            },
            stopWhen: stepCountIs(10),
            experimental_transform: smoothStream({ chunking: 'word' }),
            temperature: 0.3,
            onStepFinish: ({ toolCalls }) => {
              toolCalls?.forEach((toolCall) => {
                console.log('-'.repeat(100));
                console.log(`Tool call: ${toolCall.toolName}`);
                console.log('-'.repeat(100));
              });
            },
            onFinish: ({ usage }) => {
              try {
                const tokenData = {
                  totalTokens: usage.totalTokens || 0,
                  inputTokens: usage.inputTokens || 0,
                  outputTokens: usage.outputTokens || 0,
                  cachedTokens: usage.inputTokenDetails.cacheReadTokens || 0,
                };

                console.log('Token data', tokenData);
              } catch (error) {
                console.error('Error saving token stats:', error);
              }
            },
          });

          writer.merge(result.toUIMessageStream());
        },
        onFinish: async (response) => {
          if (!response.messages || response.messages.length === 0) {
            return;
          }
          const lastMessage = response.messages[response.messages.length - 1];
          if (!lastMessage || !lastMessage.parts || lastMessage.parts.length === 0) {
            return;
          }
          await this.prisma.chatMessage.create({
            data: {
              chatId,
              role: lastMessage.role,
              parts: lastMessage.parts as InputJsonValue,
            },
          });
        },
        onError: (error) => {
          console.log(error);
          return error instanceof Error ? error.message : String(error);
        },
      }),
    });
  }

  async getChatWithMessages(userId: string, chatId: string) {
    const chat = await this.prisma.chat.findUnique({
      where: {
        id: chatId,
        userId,
      },
      include: {
        chatMessages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    return chat;
  }

  async getChat(userId: string, chatId: string) {
    const chat = await this.prisma.chat.findUnique({
      where: { id: chatId },
    });
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    if (chat.userId !== userId) {
      throw new NotFoundException('Chat not found');
    }
    return chat;
  }

  async getChats(userId: string, query: GetChatsQueryDto) {
    const { page, limit, searchQuery } = query;
    const skip = (page - 1) * limit;
    const whereClause: Prisma.ChatWhereInput = {
      userId,
      chatMessages: {
        some: {},
      },
      ...(searchQuery && {
        title: {
          contains: searchQuery.trim(),
          mode: 'insensitive',
        },
      }),
    };

    const [chats, total] = await Promise.all([
      this.prisma.chat.findMany({
        where: { ...whereClause },
        orderBy: {
          updatedAt: 'desc',
        },
        include: {
          _count: {
            select: {
              chatMessages: true,
            },
          },
        },
        skip,
        take: limit,
      }),
      this.prisma.chat.count({
        where: { ...whereClause },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      chats,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    };
  }

  async updateChat(userId: string, chatId: string, body: UpdateChatDto) {
    const existingChat = await this.prisma.chat.findUnique({
      where: { id: chatId },
    });

    if (!existingChat || existingChat.userId !== userId) {
      throw new NotFoundException('Chat not found');
    }

    const chat = await this.prisma.chat.update({
      where: { id: chatId, userId },
      data: body,
    });
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    return { message: 'Chat updated successfully' };
  }

  async deleteChat(userId: string, chatId: string) {
    const chat = await this.prisma.chat.delete({
      where: { id: chatId, userId },
    });
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    return { message: 'Chat deleted successfully' };
  }

  async getAIConfirmationStatus(userId: string) {
    const metadata = await this.prisma.userMetadata.findUnique({
      where: { userId },
    });
    return { hasConfirmed: metadata?.hasAcceptedAITerms ?? false };
  }

  async confirmAI(userId: string, location?: RequestHint) {
    const delegate = await this.prisma.delegate.findUnique({
      where: { userId },
      select: {
        inviterId: true,
      },
    });

    const metadata = await this.prisma.userMetadata.upsert({
      where: { userId },
      create: {
        userId,
        hasAcceptedAITerms: true,
        aiTermsAcceptedAt: new Date(),
      },
      update: {
        hasAcceptedAITerms: true,
        aiTermsAcceptedAt: new Date(),
      },
    });
    const auditPayload: AuditLogEvent = {
      activity: 'AI terms confirmed',
      category: AuditLogCategory.AUTH,
      actorUserId: userId,
      targetUserId: userId,
      location,
      metadata: delegate?.inviterId
        ? {
            ownerUserId: delegate.inviterId,
            delegateId: userId,
          }
        : undefined,
    };
    this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
    return { hasConfirmed: metadata.hasAcceptedAITerms };
  }

  private async generateAndChangeTitle(userMessage: UIMessage, chatId: string) {
    const { text: title } = await generateText({
      model: this.model,
      system: `\n
      - you will generate a short title based on the first message a user begins a conversation with
      - ensure it is not more than 80 characters long (around 3-4 words only)
      - the title should be a summary of the user's message
      - Whatever the user question is or the query is, you just have to generate a title based on that. You don't have to answer anything else.
      - do not use quotes or colons`,
      prompt: JSON.stringify(userMessage),
    });
    if (title) {
      await this.prisma.chat.update({
        where: { id: chatId },
        data: { title },
      });
    }
  }
}
