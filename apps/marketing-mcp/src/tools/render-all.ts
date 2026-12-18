import { z } from "zod";
import type { Brand } from "@/domain/brand";
import { renderTemplate } from "@/domain/template";
import { toolIcons } from "@/domain/values";
import type { Tool, ToolOutput } from "@/tools/define-tool";
import { tools } from "@/tools/registry";

/** A tool with its metadata and every possible output rendered for one brand. */
export type RenderedTool = Pick<Tool, "name" | "annotations" | "outputSchema"> & {
  title: string;
  description: string;
  icons: ReturnType<typeof toolIcons>;
  inputSchema?: z.ZodObject;
  outputs: Map<string, ToolOutput>;
};

/** A stable key for a tool call's arguments; omitted and undefined arguments are the same call. */
export const argsKey = (args: Record<string, unknown>) =>
  JSON.stringify(
    Object.entries(args)
      .filter(([, value]) => value !== undefined)
      .sort(([a], [b]) => a.localeCompare(b)),
  );

/** Every argument combination a tool accepts. Tools may only take optional enum arguments, so the set is finite. */
export function argumentSets(name: string, schema: z.ZodObject | undefined): Record<string, string>[] {
  let sets: Record<string, string>[] = [{}];
  for (const [key, field] of Object.entries(schema?.shape ?? {})) {
    const inner = field instanceof z.ZodOptional ? field.unwrap() : undefined;
    if (!(inner instanceof z.ZodEnum)) throw new Error(`Tool ${name}: argument "${key}" must be an optional enum`);
    const values = inner.options.map(String);
    sets = sets.flatMap((set) => [set, ...values.map((value) => ({ ...set, [key]: value }))]);
  }
  return sets;
}

/** Renders every tool's metadata and every output for the brand; throws if the brand can't render. */
export function renderAllTools(brand: Brand): RenderedTool[] {
  return tools.map((tool: Tool) => {
    const text = brand.tools[tool.name];
    if (!text) throw new Error(`Brand has no title and description for tool: ${tool.name}`);
    const inputSchema = tool.inputSchema?.(brand);
    const outputs = new Map(
      argumentSets(tool.name, inputSchema).map((args) => [argsKey(args), tool.render(brand, args)] as const),
    );
    return {
      name: tool.name,
      title: text.title,
      description: renderTemplate(text.description, brand),
      icons: toolIcons(brand, tool.icon),
      annotations: tool.annotations,
      outputSchema: tool.outputSchema,
      inputSchema,
      outputs,
    };
  });
}
