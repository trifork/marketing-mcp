import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { previewDocument } from "@/admin/preview-markdown";
import { Label } from "@/components/ui/label";
import type { Brand } from "@/domain/brand";
import { renderTool, tools } from "@/tools/registry";
import { argsKey, argumentSets } from "@/tools/render-all";

type Rendered = { text: string; error?: undefined } | { text?: undefined; error: string };

function render(name: string, brand: Brand, args: Record<string, string>): Rendered {
  try {
    return { text: renderTool(name, brand, args).text };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

function argumentOptions(name: string, brand: Brand): Record<string, string>[] {
  try {
    return argumentSets(name, tools.find((t) => t.name === name)?.inputSchema?.(brand));
  } catch {
    return [{}];
  }
}

const argsLabel = (args: Record<string, string>) =>
  Object.entries(args)
    .map(([key, value]) => `${key}: ${value}`)
    .join(", ") || "Overview";

/** The real output of a tool for the unsaved brand, rendered in the browser with the same renderers as /mcp. */
export function ToolPreview({ brand, toolNames }: { brand: Brand; toolNames: readonly string[] }) {
  const deferred = useDeferredValue(brand);
  const [name, setName] = useState(toolNames[0] ?? "");
  const [argsId, setArgsId] = useState(argsKey({}));
  const argSets = useMemo(() => argumentOptions(name, deferred), [name, deferred]);
  const output = useMemo(
    () => render(name, deferred, argSets.find((a) => argsKey(a) === argsId) ?? {}),
    [name, deferred, argSets, argsId],
  );
  return (
    <section aria-label="Preview" className="grid gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="preview-tool">Tool</Label>
          <select
            id="preview-tool"
            className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setArgsId(argsKey({}));
            }}
          >
            {toolNames.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
        {argSets.length > 1 && (
          <div className="grid gap-1.5">
            <Label htmlFor="preview-args">Variant</Label>
            <select
              id="preview-args"
              className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
              value={argsId}
              onChange={(e) => setArgsId(e.target.value)}
            >
              {argSets.map((a) => (
                <option key={argsKey(a)} value={argsKey(a)}>
                  {argsLabel(a)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      {output.error !== undefined ? (
        <p role="alert" className="text-sm text-destructive">
          The tool can't render with these values: {output.error}
        </p>
      ) : (
        <MarkdownPreview brand={deferred} markdown={output.text} />
      )}
    </section>
  );
}

/** Tool Markdown in a sandboxed iframe (scripts only, never same-origin), sized to its content. */
export function MarkdownPreview({ brand, markdown }: { brand: Brand; markdown: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(400);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const { type, height } = (event.data ?? {}) as { type?: string; height?: number };
      if (event.source !== frame.current?.contentWindow || type !== "tf-preview-size") return;
      if (typeof height === "number" && Number.isFinite(height) && height > 0) setHeight(Math.min(height, 50_000));
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, []);
  return (
    <div className="grid gap-2">
      <iframe
        ref={frame}
        title="Tool output preview"
        sandbox="allow-scripts"
        className="w-full rounded-lg border"
        style={{ height }}
        srcDoc={previewDocument(brand, markdown)}
      />
      <details>
        <summary className="cursor-pointer text-sm text-muted-foreground">Raw text (Markdown) the AI receives</summary>
        <pre data-testid="preview-markdown" className="mt-2 max-h-96 overflow-auto rounded-lg bg-muted p-3 text-xs">
          {markdown}
        </pre>
      </details>
    </div>
  );
}
