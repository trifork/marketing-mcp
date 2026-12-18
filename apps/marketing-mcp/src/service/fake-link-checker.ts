import type { BrokenLink, LinkChecker, LinkReport } from "@/service/ports";

/** A LinkChecker without HTTP, for unit tests: the given links are broken, every other link answers. */
export class FakeLinkChecker implements LinkChecker {
  /** The URL lists passed to check(), in order. */
  checked: string[][] = [];
  /** The URL lists passed to cached(), in order. */
  cachedUrls: string[][] = [];

  constructor(public broken: BrokenLink[] = []) {}

  async check(urls: string[]): Promise<LinkReport> {
    this.checked.push(urls);
    return this.report(urls);
  }

  cached(urls: string[]) {
    this.cachedUrls.push(urls);
    return async () => this.report(urls);
  }

  private report(urls: string[]): LinkReport {
    return { checked: urls.length, broken: this.broken.filter((b) => urls.includes(b.url)) };
  }
}
