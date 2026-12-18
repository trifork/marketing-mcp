import { AzureMonitorTraceExporter } from "@azure/monitor-opentelemetry-exporter";
import { context, propagation, trace } from "@opentelemetry/api";
import { AsyncLocalStorageContextManager } from "@opentelemetry/context-async-hooks";
import { W3CTraceContextPropagator } from "@opentelemetry/core";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BasicTracerProvider, BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import pkg from "../package.json";
import type { AuditSink } from "@/service/ports";

/** Exports traces to Application Insights when APPLICATIONINSIGHTS_CONNECTION_STRING is set. Returns a flush-and-shutdown function. */
export function startTelemetry(): () => Promise<void> {
  const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;
  if (!connectionString) return async () => {};

  const provider = new BasicTracerProvider({
    resource: resourceFromAttributes({ "service.name": pkg.name, "service.version": pkg.version }),
    spanProcessors: [new BatchSpanProcessor(new AzureMonitorTraceExporter({ connectionString }))],
  });
  context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
  propagation.setGlobalPropagator(new W3CTraceContextPropagator());
  trace.setGlobalTracerProvider(provider);

  return () => provider.shutdown();
}

/**
 * Sends each audit event to Application Insights as a span named after its action (e.g. `brand.saved`), with the
 * user, time and details as attributes (customDimensions). Needs startTelemetry() to have run with a connection string.
 */
export const telemetryAuditSink: AuditSink = {
  log: ({ user, at, action, details }) =>
    trace
      .getTracer(pkg.name)
      .startSpan(action, {
        attributes: {
          "audit.user": user,
          "audit.at": at,
          "audit.action": action,
          ...Object.fromEntries(Object.entries(details).map(([k, v]) => [`audit.${k}`, JSON.stringify(v)])),
        },
      })
      .end(),
};
