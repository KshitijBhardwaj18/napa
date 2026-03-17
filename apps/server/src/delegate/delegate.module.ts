import { MailModule } from 'src/mail/mail.module';
import { Module } from '@nestjs/common';
import { DelegateController } from './delegate.controller';
import { CrudService, CommonDelegateService, InviteService } from './services';
import { AuthModule } from 'src/auth/auth.module';
import { UsersModule } from 'src/users/users.module';
@Module({
  imports: [MailModule, AuthModule, UsersModule],
  controllers: [DelegateController],
  providers: [CrudService, CommonDelegateService, InviteService],
  exports: [CrudService, CommonDelegateService, InviteService],
})
export class DelegateModule {}
