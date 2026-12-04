export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;

  return (...args: Parameters<T>) => {
    lastArgs = args;
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      if (lastArgs) {
        fn(...lastArgs);
        lastArgs = null;
      }
      timeoutId = null;
    }, delay);
  };
}

export function debounceAsync<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => Promise<void> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;

  return async (...args: Parameters<T>) => {
    lastArgs = args;
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    return new Promise<void>((resolve, reject) => {
      timeoutId = setTimeout(async () => {
        if (lastArgs) {
          try {
            await fn(...lastArgs);
            lastArgs = null;
            resolve();
          } catch (error) {
            lastArgs = null;
            reject(error);
          }
        } else {
          resolve();
        }
        timeoutId = null;
      }, delay);
    });
  };
}

interface PendingCall {
  promise: Promise<unknown>;
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}

export class Debouncer {
  private timeouts = new Map<string, ReturnType<typeof setTimeout>>();
  private latestFns = new Map<string, () => Promise<unknown>>();
  private pending = new Map<string, PendingCall>();

  debounce(key: string, fn: () => void, delay: number): void {
    const existing = this.timeouts.get(key);
    if (existing) {
      clearTimeout(existing);
    }
    const timeoutId = setTimeout(() => {
      fn();
      this.timeouts.delete(key);
    }, delay);
    this.timeouts.set(key, timeoutId);
  }

  debounceAsync<T>(key: string, fn: () => Promise<T>, delay: number): Promise<T> {
    this.latestFns.set(key, fn);

    const existing = this.timeouts.get(key);
    if (existing) {
      clearTimeout(existing);
    }

    // Every caller shares one promise, resolved by the latest call that runs.
    let entry = this.pending.get(key);
    if (!entry) {
      let resolve!: (value: unknown) => void;
      let reject!: (reason: unknown) => void;
      const promise = new Promise<unknown>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      entry = { promise, resolve, reject };
      this.pending.set(key, entry);
    }

    this.timeouts.set(
      key,
      setTimeout(() => {
        void this.runPending(key);
      }, delay)
    );

    return entry.promise as Promise<T>;
  }

  private async runPending(key: string): Promise<void> {
    const timeoutId = this.timeouts.get(key);
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    this.timeouts.delete(key);

    const fn = this.latestFns.get(key);
    const entry = this.pending.get(key);
    this.latestFns.delete(key);
    this.pending.delete(key);
    if (!entry) {
      return;
    }

    try {
      entry.resolve(fn ? await fn() : undefined);
    } catch (error) {
      entry.reject(error);
    }
  }

  /**
   * Run all pending debounced operations immediately (for testing)
   */
  flush(): Promise<unknown>[] {
    const keys = Array.from(this.pending.keys());
    this.timeouts.forEach((timeoutId) => clearTimeout(timeoutId));
    this.timeouts.clear();
    return keys.map((key) => this.runPending(key));
  }

  cancel(key: string): void {
    const existing = this.timeouts.get(key);
    if (existing) {
      clearTimeout(existing);
      this.timeouts.delete(key);
    }
    this.latestFns.delete(key);

    const entry = this.pending.get(key);
    this.pending.delete(key);
    entry?.resolve(undefined);
  }

  cancelAll(): void {
    this.timeouts.forEach((timeoutId) => clearTimeout(timeoutId));
    this.timeouts.clear();
    this.latestFns.clear();
    this.pending.forEach((entry) => entry.resolve(undefined));
    this.pending.clear();
  }
}
