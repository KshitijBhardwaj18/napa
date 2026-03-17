import { RequestHint } from '@repo/shared-types/types';

class RequestContextStore {
  private hints?: RequestHint;

  setHints(hints: RequestHint) {
    this.hints = hints;
  }

  getHints() {
    return this.hints;
  }
}

export const RequestContext = new RequestContextStore();
