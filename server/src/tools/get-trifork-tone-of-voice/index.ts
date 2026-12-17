import type { McpServer } from "@modelcontextprotocol/server";
import { toolIcons } from "../../brand";
import content from "./get-trifork-tone-of-voice.md" with { type: "text" };

export function registerToneOfVoice(server: McpServer) {
  server.registerTool(
    "get_trifork_tone_of_voice",
    {
      title: "Trifork Tone of Voice",
      description:
        "Trifork's tone of voice traits and writing rules. Use before writing or reviewing any text on behalf of Trifork.",
      icons: toolIcons("talk"),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => ({ content: [{ type: "text", text: content }] }),
  );
}
