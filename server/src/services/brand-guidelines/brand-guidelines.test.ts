import { test, expect, mock, beforeEach, describe } from "bun:test";
import { BrandGuidelinesService, downloadPdf, compressPdf } from "./brand-guidelines";
import { TtlCache } from "../../lib/cache";
import type { Execution } from "../../corax/lib/types.gen";

type ExecuteResult = Promise<{ data: Execution; error: undefined } | { data: undefined; error: unknown }>;

const mockExecute = mock(
  (): ExecuteResult =>
    Promise.resolve({
      data: { result: "# Brand Guidelines\n\nExtracted content here." } as Execution,
      error: undefined,
    }),
);

const mockFetchPdf = mock(() => Promise.resolve(Buffer.from("fake-pdf-content")));
const mockCompressPdf = mock((input: Buffer) => Promise.resolve(input));

let service: BrandGuidelinesService;
let cache: TtlCache<string>;

beforeEach(() => {
  cache = new TtlCache<string>(60_000);
  mockExecute.mockClear();
  mockFetchPdf.mockClear();
  mockCompressPdf.mockClear();

  service = new BrandGuidelinesService({
    cache,
    capabilityId: "test-capability-id",
    pdfUrl: "https://example.com/guide.pdf",
    executeCapability: mockExecute as BrandGuidelinesService["executeCapability"],
    fetchPdf: mockFetchPdf,
    compressPdf: mockCompressPdf,
  });
});

test("fetches PDF, compresses, sends to Corax, and returns extracted markdown", async () => {
  const result = await service.getGuidelines();

  expect(mockFetchPdf).toHaveBeenCalledTimes(1);
  expect(mockCompressPdf).toHaveBeenCalledTimes(1);
  expect(mockCompressPdf).toHaveBeenCalledWith(Buffer.from("fake-pdf-content"));
  expect(mockExecute).toHaveBeenCalledTimes(1);
  expect(mockExecute).toHaveBeenCalledWith({
    path: { capability_id: "test-capability-id" },
    body: {
      payload: {
        blobs: [`data:application/pdf;base64,${Buffer.from("fake-pdf-content").toString("base64")}`],
      },
    },
  });
  expect(result).toBe("# Brand Guidelines\n\nExtracted content here.");
});

test("returns cached result on subsequent calls", async () => {
  await service.getGuidelines();
  const result = await service.getGuidelines();

  expect(mockFetchPdf).toHaveBeenCalledTimes(1);
  expect(mockCompressPdf).toHaveBeenCalledTimes(1);
  expect(mockExecute).toHaveBeenCalledTimes(1);
  expect(result).toBe("# Brand Guidelines\n\nExtracted content here.");
});

test("throws when Corax returns an error", async () => {
  mockExecute.mockResolvedValueOnce({
    data: undefined,
    error: { detail: "Unauthorized" },
  });

  expect(service.getGuidelines()).rejects.toThrow("Failed to extract brand guidelines");
});

test("throws when PDF download fails", async () => {
  mockFetchPdf.mockRejectedValueOnce(new Error("Network error"));

  expect(service.getGuidelines()).rejects.toThrow("Network error");
});

describe("downloadPdf", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = originalFetch;
  });

  test("returns buffer on successful download", async () => {
    const pdfBytes = new TextEncoder().encode("fake-pdf-bytes");
    globalThis.fetch = mock(() => Promise.resolve(new Response(pdfBytes, { status: 200 }))) as unknown as typeof fetch;

    const result = await downloadPdf("https://example.com/test.pdf");

    expect(result).toBeInstanceOf(Buffer);
    expect(result.toString()).toBe("fake-pdf-bytes");
  });

  test("throws with actionable message on network error", async () => {
    const networkError = new Error("getaddrinfo ENOTFOUND example.com");
    globalThis.fetch = mock(() => Promise.reject(networkError)) as unknown as typeof fetch;

    try {
      await downloadPdf("https://example.com/test.pdf");
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(Error);
      const error = err as Error;
      expect(error.message).toContain("Failed to connect to example.com");
      expect(error.message).toContain("check DNS resolution");
      expect(error.cause).toBe(networkError);
    }
  });

  test("throws with status on HTTP error response", async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(new Response(null, { status: 404, statusText: "Not Found" })),
    ) as unknown as typeof fetch;

    expect(downloadPdf("https://example.com/missing.pdf")).rejects.toThrow("Failed to download PDF: 404 Not Found");
  });
});

describe("compressPdf", () => {
  test("throws when Ghostscript fails or is unavailable", async () => {
    const invalidPdf = Buffer.from("not-a-real-pdf");

    expect(compressPdf(invalidPdf)).rejects.toThrow(/Ghostscript exited with code|Executable not found/);
  });
});
