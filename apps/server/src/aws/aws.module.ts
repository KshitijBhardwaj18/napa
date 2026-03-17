import { Module } from '@nestjs/common';
import { S3Service } from './services/s3.service';
import { SmsService } from './services/sms.service';

@Module({
  providers: [S3Service, SmsService],
  exports: [S3Service, SmsService],
})
export class AwsModule {}
