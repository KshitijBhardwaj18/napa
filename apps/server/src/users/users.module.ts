import { Module } from '@nestjs/common';
import { UserPreferencesService } from './services/user-preferences.service';
import { UsersController } from './users.controller';
import { UserDocumentsService } from './services/user-documents.service';

@Module({
  imports: [],
  controllers: [UsersController],
  providers: [UserPreferencesService, UserDocumentsService],
  exports: [UserPreferencesService, UserDocumentsService],
})
export class UsersModule {}
