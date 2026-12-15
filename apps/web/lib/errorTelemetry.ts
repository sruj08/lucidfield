/**
 * Privacy-safe client diagnostic ring-buffer (never transmits student input or PII).
 * Exposes recent bounded diagnostics for pre-launch monitoring & rollback verification.
 */

export interface ClientDiagnosticEntry {
  readonly ts: string;
  readonly scope: string;
  readonly summary: string;
}

const MAX_ENTRIES = 25;
const buffer: ClientDiagnosticEntry[] = [];

export function recordClientDiagnostic(scope: string, error: unknown): void {
  const summary =
    error instanceof Error
      ? `${error.name}: ${error.message.slice(0, 140)}`
      : "Non-Error diagnostic event";
  buffer.unshift({
    ts: new Date().toISOString(),
    scope,
    summary,
  });
  if (buffer.length > MAX_ENTRIES) {
    buffer.length = MAX_ENTRIES;
  }
}

export function getClientDiagnostics(): readonly ClientDiagnosticEntry[] {
  return buffer;
}
