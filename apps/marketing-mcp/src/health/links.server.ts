const brandLinkPattern = /https:\/\/brand\.trifork\.com\/[^\s"'`<>()|\\]+/g;

export function extractBrandLinks(texts: string[]): string[] {
  const links = new Set<string>();
  for (const text of texts) {
    for (const [match] of text.matchAll(brandLinkPattern)) links.add(match.replace(/[.,;:]+$/, ""));
  }
  return [...links].sort();
}

export type BrokenLink = { url: string; status?: number; error?: string };
export type LinkReport = { checked: number; broken: BrokenLink[] };

type Fetch = (url: string, init: RequestInit) => Promise<Response>;
type CheckOptions = { fetch?: Fetch; concurrency?: number; timeoutMs?: number; totalTimeoutMs?: number };

export async function checkLinks(urls: string[], options: CheckOptions = {}): Promise<LinkReport> {
  const { fetch: doFetch = fetch, concurrency = 10, timeoutMs = 10_000, totalTimeoutMs = 60_000 } = options;
  if (!Number.isInteger(concurrency) || concurrency < 1) throw new RangeError("concurrency must be a positive integer");
  const broken: BrokenLink[] = [];
  const queue = [...urls];
  const deadline = AbortSignal.timeout(totalTimeoutMs);

  async function worker() {
    for (let url = queue.shift(); url !== undefined; url = queue.shift()) {
      try {
        const signal = AbortSignal.any([AbortSignal.timeout(timeoutMs), deadline]);
        let res = await doFetch(url, { method: "HEAD", signal });
        if (res.status === 405) res = await doFetch(url, { method: "GET", headers: { Range: "bytes=0-0" }, signal });
        if (!res.ok) broken.push({ url, status: res.status });
      } catch (error) {
        broken.push({ url, error: error instanceof Error ? error.message : String(error) });
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  broken.sort((a, b) => a.url.localeCompare(b.url));
  return { checked: urls.length, broken };
}

type CacheOptions = CheckOptions & { ttlMs?: number; now?: () => number };

/** Caches the link report per process, sharing one in-flight check between concurrent callers. */
export function createLinkChecker(urls: string[], options: CacheOptions = {}): () => Promise<LinkReport> {
  const { ttlMs = 30 * 60_000, now = Date.now, ...checkOptions } = options;
  let cached: { at: number; report: Promise<LinkReport> } | undefined;

  return () => {
    if (!cached || now() - cached.at >= ttlMs) {
      const report = checkLinks(urls, checkOptions);
      cached = { at: now(), report };
    }
    return cached.report;
  };
}
