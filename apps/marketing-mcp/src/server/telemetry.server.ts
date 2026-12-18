import { AzureMonitorLogExporter, AzureMonitorTraceExporter } from "@azure/monitor-opentelemetry-exporter";
import { context, propagation, trace } from "@opentelemetry/api";
import { logs, SeverityNumber } from "@opentelemetry/api-logs";
import { AsyncLocalStorageContextManager } from "@opentelemetry/context-async-hooks";
import { W3CTraceContextPropagator } from "@opentelemetry/core";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { BasicTracerProvider, BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import pkg from "../../package.json";
import type { AuditSink } from "@/service/ports";

/**
 * Exports traces and logs to Application Insights when APPLICATIONINSIGHTS_CONNECTION_STRING is set. Returns a
 * flush-and-shutdown function.
 */
export function startTelemetry(): () => Promise<void> {
  const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;
  if (!connectionString) return async () => {};

  const resource = resourceFromAttributes({ "service.name": pkg.name, "service.version": pkg.version });
  const tracerProvider = new BasicTracerProvider({
    resource,
    spanProcessors: [new BatchSpanProcessor(new AzureMonitorTraceExporter({ connectionString }))],
  });
  const loggerProvider = new LoggerProvider({ resource });
  loggerProvider.addLogRecordProcessor(new BatchLogRecordProcessor(new AzureMonitorLogExporter({ connectionString })));
  context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
  propagation.setGlobalPropagator(new W3CTraceContextPropagator());
  trace.setGlobalTracerProvider(tracerProvider);
  logs.setGlobalLoggerProvider(loggerProvider);

  return async () => {
    await Promise.all([tracerProvider.shutdown(), loggerProvider.shutdown()]);
  };
}

/**
 * Sends each audit event to Application Insights as a custom event (customEvents table) named after its action, e.g.
 * `brand.saved`, with the user, time and details as customDimensions. Needs startTelemetry() with a connection string.
 */
export const telemetryAuditSink: AuditSink = {
  log: ({ user, at, action, details }) =>
    logs.getLogger(pkg.name).emit({
      severityNumber: SeverityNumber.INFO,
      body: action,
      attributes: {
        "microsoft.custom_event.name": action,
        "audit.user": user,
        "audit.at": at,
        ...Object.fromEntries(
          Object.entries(details).map(([k, v]) => [`audit.${k}`, typeof v === "string" ? v : JSON.stringify(v)]),
        ),
      },
    }),
};
