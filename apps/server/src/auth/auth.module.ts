import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './controllers/auth.controller';
import { AdminAuthController } from './controllers/admin-auth.controller';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { config } from 'src/common/config';
import { MailModule } from 'src/mail/mail.module';
import { AwsModule } from 'src/aws/aws.module';
import { CommonAuthService, LoginService, RegisterService, PasswordService, AdminLoginService } from './services';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: config.jwt.secret,
      signOptions: { expiresIn: config.jwt.expiresIn },
    } as JwtSignOptions),
    MailModule,
    UsersModule,
    AwsModule,
  ],
  controllers: [AuthController, AdminAuthController],
  providers: [LoginService, RegisterService, PasswordService, CommonAuthService, JwtStrategy, AdminLoginService],
  exports: [JwtModule, CommonAuthService],
})
export class AuthModule {}
