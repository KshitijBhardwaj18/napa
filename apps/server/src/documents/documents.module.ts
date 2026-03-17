import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentVersionsService } from './services/document-versions.service';
import { AwsModule } from 'src/aws/aws.module';
import { HelperService } from './services/helper.service';

@Module({
  imports: [AwsModule],
  controllers: [DocumentsController],
  providers: [DocumentVersionsService, HelperService],
  exports: [DocumentVersionsService],
})
export class DocumentsModule {}
