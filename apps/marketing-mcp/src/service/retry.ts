import { isDbUnavailable, type DbUnavailableError } from "@/service/ports";

export type RetryOptions = {
  /** How long to keep retrying an unavailable database, in ms. */
  windowMs?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  onRetry?: (error: DbUnavailableError, delayMs: number) => void;
};

/** Retries `run` with exponential backoff while the database is unavailable; any other error fails at once. */
export async function retryWhileUnavailable<T>(run: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const {
    windowMs = 120_000,
    initialDelayMs = 1_000,
    maxDelayMs = 15_000,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now = Date.now,
    onRetry,
  } = options;
  const deadline = now() + windowMs;
  for (let delay = initialDelayMs; ; delay = Math.min(delay * 2, maxDelayMs)) {
    try {
      return await run();
    } catch (error) {
      if (!isDbUnavailable(error)) throw error;
      const wait = Math.min(delay, deadline - now());
      if (wait <= 0) throw error;
      onRetry?.(error, wait);
      await sleep(wait);
    }
  }
}
