import { AsyncLocalStorage } from 'node:async_hooks';
import type { TraceContext } from './types.js';

export class TraceContextManager {
  private readonly storage = new AsyncLocalStorage<TraceContext>();

  run<T>(context: TraceContext, fn: () => T): T {
    return this.storage.run(context, fn);
  }

  getCurrent(): TraceContext | undefined {
    return this.storage.getStore();
  }
}
