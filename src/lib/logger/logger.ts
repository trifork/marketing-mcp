type LogLevel = "info" | "warn" | "error";

export interface Logger {
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, meta?: Record<string, unknown>) => void;
}

function formatTimestamp(): string {
  return new Date().toISOString();
}

function log(level: LogLevel, scope: string, message: string, meta?: Record<string, unknown>): void {
  const parts = [`[${formatTimestamp()}]`, `[${level.toUpperCase()}]`, `[${scope}]`, message];
  if (meta) {
    parts.push(JSON.stringify(meta));
  }
  console.error(parts.join(" "));
}

export function createLogger(scope: string): Logger {
  return {
    info: (message: string, meta?: Record<string, unknown>) => log("info", scope, message, meta),
    warn: (message: string, meta?: Record<string, unknown>) => log("warn", scope, message, meta),
    error: (message: string, meta?: Record<string, unknown>) => log("error", scope, message, meta),
  };
}
