/** The managed email API marks a failed idempotency key as permanently failed. */
export function isFailedEmailRun(error: unknown): boolean {
  return typeof error === "object" && error !== null &&
    (error as { code?: unknown }).code === "run_failed";
}

/** Retry only an explicitly failed send, once, without weakening normal dedupe. */
export async function sendWithFailedRunRetry<T>(
  idempotencyKey: string,
  send: (key: string) => Promise<T>,
  retryId: () => string = () => crypto.randomUUID(),
): Promise<T> {
  try {
    return await send(idempotencyKey);
  } catch (error) {
    if (!isFailedEmailRun(error)) throw error;
    return send(`${idempotencyKey}-retry-${retryId()}`);
  }
}
