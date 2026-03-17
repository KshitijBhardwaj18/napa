import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class HelperService {
  constructor(private readonly prisma: PrismaService) {}
  async getDelegateUserId(delegateId: string) {
    const delegate = await this.prisma.delegate.findUnique({
      where: { id: delegateId },
      select: { userId: true },
    });
    if (!delegate) {
      throw new NotFoundException('Delegate not found');
    }
    return delegate.userId;
  }
}
