import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserPreferencesDto } from '../dto/user-preferences.dto';

@Injectable()
export class UserPreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  async getPreferences(userId: string) {
    const preferences = await this.prisma.userMetadata.findUnique({
      where: { userId },
    });

    return preferences;
  }

  async updatePreferences(userId: string, data: UpdateUserPreferencesDto) {
    const preferences = await this.prisma.userMetadata.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        ...data,
      },
    });

    return preferences;
  }
}
