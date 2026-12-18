import { definePlugin } from "nitro";
import { startTelemetry } from "@/server/telemetry.server";

export default definePlugin((nitroApp) => {
  const shutdownTelemetry = startTelemetry();
  nitroApp.hooks.hook("shutdown", ({ waitUntil }) => waitUntil(shutdownTelemetry()));
});
