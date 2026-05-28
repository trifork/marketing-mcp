import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: `${process.env.CORAX_BASE_URL}/openapi.json`,
  output: "src/corax/lib",
});
