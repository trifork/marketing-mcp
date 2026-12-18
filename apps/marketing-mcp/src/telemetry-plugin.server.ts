import { definePlugin } from "nitro";
import { startTelemetry } from "@/telemetry.server";

export default definePlugin((nitroApp) => {
  const shutdownTelemetry = startTelemetry();
  nitroApp.hooks.hook("shutdown", ({ waitUntil }) => waitUntil(shutdownTelemetry()));
});
