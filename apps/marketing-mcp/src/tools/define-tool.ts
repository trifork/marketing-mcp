import type { z } from "zod";
import type { Brand } from "@/domain/brand";

export type ToolOutput = { text: string; structuredContent?: Record<string, unknown> };

type ToolConfig<Input extends z.ZodObject> = {
  /** snake_case version of the folder name. */
  name: string;
  /** Name of an official Trifork icon in the brand's icon list. */
  icon: string;
  annotations: { readOnlyHint: boolean; openWorldHint?: boolean };
  /** Derived from the brand when the arguments depend on brand data, such as enum values. */
  inputSchema?: (brand: Brand) => Input;
  outputSchema?: z.ZodObject;
  render: (brand: Brand, args: z.infer<Input>) => ToolOutput;
};

export type Tool = ToolConfig<z.ZodObject>;

/** A tool's metadata and its pure render over the brand; title and description come from `brand.tools`. */
export function defineTool<Input extends z.ZodObject = z.ZodObject<Record<never, never>>>(
  tool: ToolConfig<Input>,
): Tool {
  return tool as unknown as Tool;
}
