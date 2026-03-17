import { OnEvent } from '@nestjs/event-emitter';
import { Controller, Sse, MessageEvent } from '@nestjs/common';
import { Observable } from 'rxjs';

@Controller('sse')
export class SseController {
  private readonly listeners: Set<(payload: any) => void> = new Set();

  @Sse('delegates')
  streamAll(): Observable<MessageEvent> {
    return new Observable<MessageEvent>((observer) => {
      const listener = (payload: any) => {
        observer.next({ data: payload });
      };

      this.listeners.add(listener);

      return () => {
        this.listeners.delete(listener);
      };
    });
  }

  @OnEvent('delegate.updated')
  handleDelegateUpdated(payload: { delegateId: string }) {
    this.listeners.forEach((listener) => listener(payload));
  }
}
