import { describe, expect, it } from "bun:test";
import { checkLinks, createLinkChecker, extractBrandLinks } from "./links.server";

const base = "https://brand.trifork.com/wp-content/uploads";

const fakeFetch = (statuses: Record<string, number | Error>) => async (url: string) => {
  const status = statuses[url] ?? 200;
  if (status instanceof Error) throw status;
  return new Response(null, { status });
};

describe("extractBrandLinks", () => {
  it("finds unique brand.trifork.com URLs across texts and strips trailing punctuation", () => {
    const links = extractBrandLinks([
      `See ${base}/a.png, and "${base}/b.svg".`,
      `| ${base}/a.png | https://example.com/c.png |`,
      `<img src="${base}/c.jpg" />`,
    ]);

    expect(links).toEqual([`${base}/a.png`, `${base}/b.svg`, `${base}/c.jpg`]);
  });
});

describe("checkLinks", () => {
  it("reports non-OK statuses and network errors as broken", async () => {
    const urls = [`${base}/ok.png`, `${base}/missing.png`, `${base}/down.png`];
    const report = await checkLinks(urls, {
      fetch: fakeFetch({ [`${base}/missing.png`]: 404, [`${base}/down.png`]: new Error("timeout") }),
    });

    expect(report).toEqual({
      checked: 3,
      broken: [
        { url: `${base}/down.png`, error: "timeout" },
        { url: `${base}/missing.png`, status: 404 },
      ],
    });
  });

  it("sends HEAD requests", async () => {
    const methods: (string | undefined)[] = [];
    await checkLinks([`${base}/a.png`], {
      fetch: async (_, init) => {
        methods.push(init.method);
        return new Response(null);
      },
    });

    expect(methods).toEqual(["HEAD"]);
  });

  it("retries with GET when HEAD is not allowed", async () => {
    const methods: (string | undefined)[] = [];
    const report = await checkLinks([`${base}/a.png`], {
      fetch: async (_, init) => {
        methods.push(init.method);
        return new Response(null, { status: init.method === "HEAD" ? 405 : 206 });
      },
    });

    expect(methods).toEqual(["HEAD", "GET"]);
    expect(report.broken).toEqual([]);
  });

  it("rejects a non-positive concurrency", async () => {
    await expect(checkLinks([`${base}/a.png`], { fetch: fakeFetch({}), concurrency: 0 })).rejects.toThrow(RangeError);
  });

  it("reports links still pending at the total deadline as broken", async () => {
    const hang = (_: string, init: RequestInit) =>
      new Promise<Response>((_, reject) => {
        const abort = () => reject(new Error("aborted"));
        if (init.signal?.aborted) abort();
        init.signal?.addEventListener("abort", abort);
      });
    const report = await checkLinks([`${base}/a.png`, `${base}/b.png`], {
      fetch: hang,
      concurrency: 1,
      totalTimeoutMs: 20,
    });

    expect(report.broken.map((b) => b.url)).toEqual([`${base}/a.png`, `${base}/b.png`]);
  });
});

describe("createLinkChecker", () => {
  it("reuses the report until the TTL expires", async () => {
    let calls = 0;
    let time = 0;
    const check = createLinkChecker([`${base}/a.png`], {
      ttlMs: 1000,
      now: () => time,
      fetch: async () => {
        calls++;
        return new Response(null);
      },
    });

    await Promise.all([check(), check()]);
    time = 999;
    await check();
    expect(calls).toBe(1);

    time = 1000;
    await check();
    expect(calls).toBe(2);
  });
});
