import { Injectable } from '@nestjs/common';
import { DocumentType } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditLogCategory } from '@repo/db';
import { RequestHint } from '@repo/shared-types/types';

@Injectable()
export class UserDocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async getDocumentsStatus(userId: string) {
    const metadata = await this.prisma.userMetadata.findUnique({
      where: { userId },
    });

    const [latestPrivacyVersion, latestTermsVersion] = await Promise.all([
      this.prisma.documentVersion.findFirst({
        where: {
          documentType: DocumentType.PRIVACY_POLICY,
        },
        orderBy: {
          version: 'desc',
        },
      }),
      this.prisma.documentVersion.findFirst({
        where: {
          documentType: DocumentType.TERMS_AND_CONDITIONS,
        },
        orderBy: {
          version: 'desc',
        },
      }),
    ]);

    let hasAcceptedDocuments = false;
    let hasPriorAcceptance = false;

    if (metadata?.acceptedPrivacyVersionId || metadata?.acceptedTermsVersionId) {
      hasPriorAcceptance = true;
    }

    if (
      metadata?.acceptedPrivacyVersionId === latestPrivacyVersion?.id &&
      metadata?.acceptedTermsVersionId === latestTermsVersion?.id
    ) {
      hasAcceptedDocuments = true;
    }

    return { hasAcceptedDocuments, hasPriorAcceptance };
  }

  async acceptDocuments(userId: string, location?: RequestHint) {
    const [latestPrivacyVersion, latestTermsVersion] = await Promise.all([
      this.prisma.documentVersion.findFirst({
        where: {
          documentType: DocumentType.PRIVACY_POLICY,
        },
        orderBy: {
          version: 'desc',
        },
      }),
      this.prisma.documentVersion.findFirst({
        where: {
          documentType: DocumentType.TERMS_AND_CONDITIONS,
        },
        orderBy: {
          version: 'desc',
        },
      }),
    ]);

    const delegate = await this.prisma.delegate.findUnique({
      where: { userId },
      select: {
        inviterId: true,
      },
    });

    await this.prisma.userMetadata.upsert({
      where: { userId },
      update: {
        acceptedPrivacyVersionId: latestPrivacyVersion?.id,
        acceptedTermsVersionId: latestTermsVersion?.id,
        documentsAcceptedAt: new Date(),
      },
      create: {
        userId,
        acceptedPrivacyVersionId: latestPrivacyVersion?.id,
        acceptedTermsVersionId: latestTermsVersion?.id,
        documentsAcceptedAt: new Date(),
      },
    });

    const auditPayload: AuditLogEvent = {
      activity: 'Accepted Privacy Policy and Terms & Conditions',
      category: AuditLogCategory.LEGAL,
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
    return { message: 'Documents accepted successfully' };
  }
}
