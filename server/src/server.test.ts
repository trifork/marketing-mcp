import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { describe, expect, it } from "bun:test";
import pkg from "../package.json";
import { createServer } from "./server";

describe("createServer", () => {
  it("identifies as Trifork Marketing MCP", async () => {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "test-client", version: "1.0.0" });

    await createServer().connect(serverTransport);
    await client.connect(clientTransport);

    expect(client.getServerVersion()).toMatchObject({
      name: "trifork-marketing-mcp",
      title: "Trifork Marketing MCP",
      version: pkg.version,
    });

    await client.close();
  });
});
