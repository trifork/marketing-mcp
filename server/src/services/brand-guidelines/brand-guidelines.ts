import { z } from "zod";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeFile, readFile, unlink } from "node:fs/promises";
import type { TtlCache } from "../../lib/cache";
import { createLogger } from "../../lib/logger";
import type { executeCapabilityV1CapabilitiesCapabilityIdExecutionsPost } from "../../corax/lib/sdk.gen";
import type { ExecutionCreate } from "../../corax/lib/types.gen";

const log = createLogger("brand-guidelines");

const CACHE_KEY = "brand-guidelines";

const ExtractionResultSchema = z.object({
  result: z.string(),
});

interface BrandGuidelinesServiceOptions {
  cache: TtlCache<string>;
  capabilityId: string;
  pdfUrl: string;
  executeCapability: typeof executeCapabilityV1CapabilitiesCapabilityIdExecutionsPost;
  fetchPdf: (url: string) => Promise<Buffer>;
  compressPdf: (input: Buffer) => Promise<Buffer>;
}

export class BrandGuidelinesService {
  private readonly cache: TtlCache<string>;
  private readonly capabilityId: string;
  private readonly pdfUrl: string;
  private readonly executeCapability: BrandGuidelinesServiceOptions["executeCapability"];
  private readonly fetchPdf: BrandGuidelinesServiceOptions["fetchPdf"];
  private readonly compressPdf: BrandGuidelinesServiceOptions["compressPdf"];

  constructor(options: BrandGuidelinesServiceOptions) {
    this.cache = options.cache;
    this.capabilityId = options.capabilityId;
    this.pdfUrl = options.pdfUrl;
    this.executeCapability = options.executeCapability;
    this.fetchPdf = options.fetchPdf;
    this.compressPdf = options.compressPdf;
  }

  async getGuidelines(): Promise<string> {
    const cached = this.cache.get(CACHE_KEY);
    if (cached) {
      log.info("Cache hit");
      return cached;
    }
    log.info("Cache miss, fetching guidelines");

    const pdfBuffer = await this.fetchPdf(this.pdfUrl);

    const compressed = await this.compressPdf(pdfBuffer);

    const base64 = compressed.toString("base64");
    const blob = `data:application/pdf;base64,${base64}`;

    const body: ExecutionCreate = {
      payload: { blobs: [blob] },
    };

    log.info("Calling Corax capability", { capabilityId: this.capabilityId });
    const { data, error } = await this.executeCapability({
      path: { capability_id: this.capabilityId },
      body,
    });

    if (error || !data) {
      log.error("Corax extraction failed", { error: error ? String(error) : "no data returned" });
      throw new Error("Failed to extract brand guidelines from Corax");
    }

    log.info("Corax extraction succeeded");
    const parsed = ExtractionResultSchema.parse(data);
    this.cache.set(CACHE_KEY, parsed.result);
    return parsed.result;
  }
}

export async function downloadPdf(url: string): Promise<Buffer> {
  log.info("Fetching PDF from URL", { url });
  let response: Response;
  try {
    response = await fetch(url);
  } catch (err) {
    log.error("PDF fetch failed (network/DNS error)", { url, error: String(err) });
    throw new Error(
      `Failed to connect to ${new URL(url).hostname} — check DNS resolution and network access from the container.`,
      { cause: err },
    );
  }
  if (!response.ok) {
    log.error("PDF download failed", { status: response.status, statusText: response.statusText });
    throw new Error(`Failed to download PDF: ${response.status} ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  log.info("PDF download complete", { bytes: arrayBuffer.byteLength });
  return Buffer.from(arrayBuffer);
}

export async function compressPdf(input: Buffer): Promise<Buffer> {
  const inputPath = join(tmpdir(), `input-${Date.now()}.pdf`);
  const outputPath = join(tmpdir(), `output-${Date.now()}.pdf`);

  log.info("Compressing PDF with Ghostscript", { inputBytes: input.length });
  await writeFile(inputPath, input);

  try {
    await new Promise<void>((resolve, reject) => {
      const proc = spawn("gs", [
        "-sDEVICE=pdfwrite",
        "-dCompatibilityLevel=1.4",
        "-dPDFSETTINGS=/ebook",
        "-dNOPAUSE",
        "-dQUIET",
        "-dBATCH",
        `-sOutputFile=${outputPath}`,
        inputPath,
      ]);

      proc.on("close", (code) => {
        if (code === 0) {
          log.info("Ghostscript completed successfully");
          resolve();
        } else {
          log.error("Ghostscript failed", { exitCode: code });
          reject(new Error(`Ghostscript exited with code ${code}`));
        }
      });

      proc.on("error", (err) => {
        log.error("Ghostscript spawn error", { error: String(err) });
        reject(err);
      });
    });

    const output = await readFile(outputPath);
    log.info("PDF compression complete", { outputBytes: output.length });
    return output;
  } finally {
    await unlink(inputPath).catch(() => {});
    await unlink(outputPath).catch(() => {});
  }
}
