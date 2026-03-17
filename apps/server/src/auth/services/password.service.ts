import { ResetPasswordDto, ResetPasswordEmailDto } from '../dto/auth.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { resetPasswordEmailTemplate } from 'src/mail/templates/reset-password';
import { config } from 'src/common/config';
import { BadRequestException, Injectable } from '@nestjs/common';
import { randomId } from 'src/common/utils/string';
import * as bcrypt from 'bcrypt';
import { calculatePasswordStrength } from 'src/common/helpers/password.helper';

@Injectable()
export class PasswordService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService
  ) {}

  public async sendResetPasswordEmail(resetPasswordEmailDto: ResetPasswordEmailDto) {
    const { email } = resetPasswordEmailDto;
    const user = await this.prisma.user.findUnique({
      where: { email, userAuth: { isVerified: true } },
      include: {
        userAuth: true,
      },
    });
    if (!user || !user.userAuth) {
      throw new BadRequestException('Email is not registered');
    }
    const passwordResetToken = randomId(16);
    const passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000); // expire in 30 minutes
    await this.prisma.userAuth.update({
      where: { id: user.userAuth.id },
      data: {
        passwordResetToken,
        passwordResetExpiresAt,
      },
    });
    await this.mailService.sendMail({
      to: email,
      subject: 'Reset Password',
      html: resetPasswordEmailTemplate({
        name: user.firstName ?? '',
        resetLink: `${config.urls.frontend}/reset-password?token=${passwordResetToken}`,
      }),
    });
    return { message: 'Reset password email sent successfully' };
  }

  public async verifyResetPasswordToken(token: string) {
    const userAuth = await this.prisma.userAuth.findFirst({
      where: { passwordResetToken: token, passwordResetExpiresAt: { gt: new Date() } },
    });
    if (!userAuth) {
      throw new BadRequestException('Invalid or expired token');
    }
    return { message: 'Reset password token verified successfully' };
  }

  public async resetPasswordByToken(resetPasswordDto: ResetPasswordDto) {
    const { password, confirmPassword, token } = resetPasswordDto;
    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }
    const userAuth = await this.prisma.userAuth.findFirst({
      where: { passwordResetToken: token, passwordResetExpiresAt: { gt: new Date() } },
    });
    if (!userAuth) {
      throw new BadRequestException('Invalid or expired token');
    }
    const newPasswordHash = await bcrypt.hash(password, 10);
    const passwordStrength = calculatePasswordStrength(password);

    await this.prisma.$transaction(async (tx) => {
      await tx.userAuth.update({
        where: { id: userAuth.id },
        data: { passwordHash: newPasswordHash, passwordStrength },
      });
      await tx.userAuth.update({
        where: { id: userAuth.id },
        data: { passwordResetToken: null, passwordResetExpiresAt: null },
      });
    });
    return { message: 'Password reset successfully' };
  }
}
