import test from "ava";
import { batchStream, takeStream } from "./index.js";

test("takeStream(0) closes without waiting for an upstream chunk", async (t) => {
  const transform = takeStream(0);
  const reader = transform.readable.getReader();
  let timeout;
  try {
    const result = await Promise.race([
      reader.read(),
      new Promise((resolve) => {
        timeout = setTimeout(() => resolve("still pending"), 100);
      }),
    ]);
    t.deepEqual(result, { done: true, value: undefined });
  } finally {
    clearTimeout(timeout);
    await reader.cancel();
  }
});

test("rejects take counts that the counter cannot reach reliably", (t) => {
  t.throws(() => takeStream(Number.MAX_SAFE_INTEGER + 1), {
    instanceOf: RangeError,
  });
  t.notThrows(() => takeStream(Number.MAX_SAFE_INTEGER));
});

test("rejects batch sizes larger than a JavaScript array", (t) => {
  t.throws(() => batchStream(2 ** 32), { instanceOf: RangeError });
  t.notThrows(() => batchStream(2 ** 32 - 1));
});
