import { client } from "./lib/client.gen";
import { createLogger } from "../lib/logger";

const log = createLogger("corax");

client.setConfig({
  baseUrl: process.env.CORAX_BASE_URL,
});

log.info("Corax client configured", { baseUrl: process.env.CORAX_BASE_URL });

client.interceptors.request.use((request) => {
  request.headers.set("X-API-Key", process.env.CORAX_API_KEY!);
  return request;
});
