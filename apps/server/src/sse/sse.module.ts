import { Module } from '@nestjs/common';
import { SseController } from './sse.controller';

@Module({
  imports: [],
  controllers: [SseController],
})
export class SseModule {}
