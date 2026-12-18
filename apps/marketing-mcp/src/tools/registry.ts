import type { Brand } from "@/domain/brand";
import type { Tool, ToolOutput } from "@/tools/define-tool";
import { colors } from "@/tools/get-trifork-colors";
import { components } from "@/tools/get-trifork-components";
import { designTokens } from "@/tools/get-trifork-design-tokens";
import { icons } from "@/tools/get-trifork-icons";
import { imagery } from "@/tools/get-trifork-imagery";
import { layout } from "@/tools/get-trifork-layout";
import { logos } from "@/tools/get-trifork-logos";
import { slideTemplate } from "@/tools/get-trifork-slide-template";
import { socialPostGuidelines } from "@/tools/get-trifork-social-post-guidelines";
import { toneOfVoice } from "@/tools/get-trifork-tone-of-voice";
import { typography } from "@/tools/get-trifork-typography";

/** Every tool, in the order tools/list returns them. */
export const tools: Tool[] = [
  toneOfVoice,
  colors,
  typography,
  layout,
  designTokens,
  logos,
  icons,
  imagery,
  components,
  slideTemplate,
  socialPostGuidelines,
];

/** Renders a tool's output for the brand, validating `args` against its brand-derived input schema. */
export function renderTool(name: string, brand: Brand, args: Record<string, unknown> = {}): ToolOutput {
  const tool = tools.find((t) => t.name === name);
  if (!tool) throw new Error(`Unknown tool: ${name}`);
  return tool.render(brand, tool.inputSchema ? tool.inputSchema(brand).parse(args) : {});
}
