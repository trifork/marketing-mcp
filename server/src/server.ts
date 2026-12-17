import { McpServer } from "@modelcontextprotocol/server";
import pkg from "../package.json";
import { registerColors } from "./tools/get-trifork-colors";
import { registerComponents } from "./tools/get-trifork-components";
import { registerDesignTokens } from "./tools/get-trifork-design-tokens";
import { registerIcons } from "./tools/get-trifork-icons";
import { registerImagery } from "./tools/get-trifork-imagery";
import { registerLayout } from "./tools/get-trifork-layout";
import { registerLogos } from "./tools/get-trifork-logos";
import { registerSlideTemplate } from "./tools/get-trifork-slide-template";
import { registerSocialPostGuidelines } from "./tools/get-trifork-social-post-guidelines";
import { registerToneOfVoice } from "./tools/get-trifork-tone-of-voice";
import { registerTypography } from "./tools/get-trifork-typography";

export function createServer(): McpServer {
  const server = new McpServer(
    {
      name: "trifork-marketing-mcp",
      title: "Trifork Marketing MCP",
      version: pkg.version,
    },
    { openTelemetry: true },
  );

  registerToneOfVoice(server);
  registerColors(server);
  registerTypography(server);
  registerLayout(server);
  registerDesignTokens(server);
  registerLogos(server);
  registerIcons(server);
  registerImagery(server);
  registerComponents(server);
  registerSlideTemplate(server);
  registerSocialPostGuidelines(server);

  return server;
}
