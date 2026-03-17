import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserProfileDto } from '../dto/update-user.dto';
import { Prisma, User, UserProfile } from '@repo/db';
import { RequestHint } from '@repo/shared-types/types';
type CommonKeys = keyof UpdateUserProfileDto | keyof User;

@Injectable()
export class ProfileChangeTrackerService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly fieldNames = {
    firstName: 'First Name',
    lastName: 'Last Name',
    phoneNumber: 'Phone Number',
    dateOfBirth: 'Date of Birth',
    street: 'Street',
    city: 'City',
    state: 'State',
    zipCode: 'Zip Code',
    financialAdvisorName: 'Financial Advisor Name',
    financialAdvisorPhone: 'Financial Advisor Phone',
    financialAdvisorEmail: 'Financial Advisor Email',
    powerOfAttorneyName: 'Power of Attorney Name',
    powerOfAttorneyPhone: 'Power of Attorney Phone',
    powerOfAttorneyEmail: 'Power of Attorney Email',
  } satisfies Partial<Record<CommonKeys, string>>;

  async trackChanges({
    userId,
    oldData,
    newData,
    requestHints,
    tx,
  }: {
    userId: string;
    oldData: Partial<User & { userProfile?: UserProfile | null }>;
    newData: Record<string, any>;
    requestHints: RequestHint;
    tx?: Prisma.TransactionClient;
  }) {
    const prisma = tx || this.prisma;
    const changedFields = new Set<string>();

    const oldProfileData: UpdateUserProfileDto = {
      firstName: oldData?.firstName ?? undefined,
      lastName: oldData?.lastName ?? undefined,
      dateOfBirth: oldData.userProfile?.dateOfBirth
        ? new Date(oldData.userProfile?.dateOfBirth).toISOString().split('T')[0]
        : undefined,
      street: oldData.userProfile?.street ?? undefined,
      city: oldData.userProfile?.city ?? undefined,
      state: oldData.userProfile?.state ?? undefined,
      zipCode: oldData.userProfile?.zipCode ?? undefined,
      financialAdvisorName: oldData.userProfile?.financialAdvisorName ?? undefined,
      financialAdvisorPhone: oldData.userProfile?.financialAdvisorPhone ?? undefined,
      financialAdvisorEmail: oldData.userProfile?.financialAdvisorEmail ?? undefined,
      powerOfAttorneyName: oldData.userProfile?.powerOfAttorneyName ?? undefined,
      powerOfAttorneyPhone: oldData.userProfile?.powerOfAttorneyPhone ?? undefined,
      powerOfAttorneyEmail: oldData.userProfile?.powerOfAttorneyEmail ?? undefined,
    };

    Object.keys(this.fieldNames).forEach((field) => {
      if (!(field in newData)) return;

      const oldValue = this.normalizeValue(oldProfileData[field]);
      const newValue = this.normalizeValue(newData[field]);

      if (oldValue !== newValue) {
        changedFields.add(this.fieldNames[field]);
      }
    });

    if (changedFields.size === 0) return;

    const locationParts = [requestHints.city, requestHints.state, requestHints.country].filter(Boolean);
    const location = locationParts.length > 0 ? locationParts.join(', ') : 'Unknown';

    await prisma.profileChangeHistory.create({
      data: {
        userId,
        activity: {
          fieldsChanged: Array.from(changedFields),
          location,
        },
      },
    });
  }

  async getChangeHistory(userId: string) {
    return await this.prisma.profileChangeHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        activity: true,
        createdAt: true,
      },
    });
  }

  private normalizeValue(value: unknown): string | number {
    if (value instanceof Date) return new Date(value).getTime();
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'bigint') return value.toString();

    return '';
  }
}
