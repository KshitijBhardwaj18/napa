import { Module } from '@nestjs/common';
import { AwsModule } from 'src/aws/aws.module';
import { AdminResourcesController } from './controllers/admin-resources.controller';
import { ResourcesController } from './controllers/resources.controller';
import { CrudService } from './services/crud.service';
import { HelperService } from './services/helper.service';

@Module({
  imports: [AwsModule],
  controllers: [ResourcesController, AdminResourcesController],
  providers: [CrudService, HelperService],
})
export class ResourcesModule {}
