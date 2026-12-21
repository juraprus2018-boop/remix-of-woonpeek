import { strict as assert } from "node:assert";
import { sendWithFailedRunRetry } from "./send-with-failed-retry.ts";

Deno.test("a successful send keeps its stable idempotency key", async () => {
  const keys: string[] = [];
  const result = await sendWithFailedRunRetry("alert-1", async (key) => {
    keys.push(key);
    return "sent";
  });
  assert.equal(result, "sent");
  assert.deepEqual(keys, ["alert-1"]);
});

Deno.test("a failed run is retried once with a fresh key", async () => {
  const keys: string[] = [];
  const result = await sendWithFailedRunRetry("alert-1", async (key) => {
    keys.push(key);
    if (keys.length === 1) throw { code: "run_failed" };
    return "sent";
  }, () => "new-attempt");
  assert.equal(result, "sent");
  assert.deepEqual(keys, ["alert-1", "alert-1-retry-new-attempt"]);
});

Deno.test("other email errors are not retried", async () => {
  let calls = 0;
  await assert.rejects(() => sendWithFailedRunRetry("alert-1", async () => {
    calls++;
    throw new Error("recipient rejected");
  }), /recipient rejected/);
  assert.equal(calls, 1);
});

Deno.test("a second failed run is returned to the caller", async () => {
  let calls = 0;
  await assert.rejects(() => sendWithFailedRunRetry("alert-1", async () => {
    calls++;
    throw { code: "run_failed", message: "still failed" };
  }, () => "new-attempt"), (error: unknown) => {
    assert.equal((error as { message?: string }).message, "still failed");
    return true;
  });
  assert.equal(calls, 2);
});
