import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULTS, normalize } from "../src/config.mjs";
import { selectContext } from "../src/run.mjs";
test("invalid timeouts fall back to defaults", () => {
  for (const timeoutMs of [1000.5, -1, NaN, Infinity, 30001]) assert.equal(normalize({ timeoutMs }).timeoutMs, DEFAULTS.timeoutMs);
  for (const timeoutMs of [500, 1000, 30000]) assert.equal(normalize({ timeoutMs }).timeoutMs, timeoutMs);
});
test("direct fractional timeout returns empty context without network", async () => {
  const previous = process.env.JEV_API_KEY;
  const original = globalThis.fetch;
  let requests = 0;
  process.env.JEV_API_KEY = "synthetic-test-key";
  globalThis.fetch = async () => { requests++; throw new Error("unexpected network"); };
  try {
    const result = await selectContext({ prompt: "Review the synthetic application", cwd: "", config: { ...DEFAULTS, timeoutMs: 1000.5 } });
    assert.equal(result.context, "");
    assert.match(result.decision.error, /integer|range/i);
    assert.equal(requests, 0);
  } finally {
    globalThis.fetch = original;
    if (previous === undefined) delete process.env.JEV_API_KEY;
    else process.env.JEV_API_KEY = previous;
  }
});
