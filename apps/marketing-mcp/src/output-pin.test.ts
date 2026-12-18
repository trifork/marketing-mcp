import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { expect, it } from "bun:test";
import { loadBrand } from "./brand/load-brand.server";
import { createServer } from "./server.server";
import { renderAllTools } from "./tools/render-all";
import { argumentSets } from "./tool-calls";

// Pins every tool's metadata and output during the data-driven refactor; deleted in P2 once the DB seed matches.
it("keeps tools/list and every tools/call output unchanged", async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "output-pin", version: "1.0.0" });
  await createServer(renderAllTools(loadBrand())).connect(serverTransport);
  await client.connect(clientTransport);

  const { tools } = await client.listTools();
  const outputs: Record<string, unknown> = {};
  for (const tool of tools) {
    for (const args of await argumentSets(client, tool.name)) {
      outputs[`${tool.name} ${JSON.stringify(args)}`] = await client.callTool({ name: tool.name, arguments: args });
    }
  }
  await client.close();

  expect(tools).toMatchSnapshot();
  expect(outputs).toMatchSnapshot();
});
