import assert from "node:assert/strict";
import { test } from "node:test";
import { choose } from "../src/select.mjs";
test("rejects invalid probabilities before ranking", () => {
  const scores = [2, -0.1, NaN, Infinity, undefined, 0.95, 0, 1];
  const rows = scores.map((_, id) => ({ id }));
  const answers = Object.fromEntries(scores.map((noul, i) => [`r${i+1}`, { noul }]));
  const config = { mode: "all", minProbability: 0, maxInject: 20 };
  assert.deepEqual(choose(rows, answers, config).picked.map(s => s.probability), [1, 0.95, 0]);
  assert.equal(choose(rows, answers, { ...config, mode: "top1" }).picked[0].row.id, 7);
});
