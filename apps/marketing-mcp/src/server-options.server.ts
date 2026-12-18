import { defineServerEntry } from "nitro";

// Listener options for the Nitro bun server; TanStack Start handles every request. PORT/NITRO_PORT override the port.
export default defineServerEntry({
  port: 8809,
  // /health/links can outlast Bun's 10 s default idle timeout; checkLinks caps it at 60 s.
  bun: { idleTimeout: 90 },
});
