import assert from "node:assert/strict";
import { test } from "node:test";
import { findCandidates } from "../src/claude-mem.mjs";
test("unresolved projects cannot broaden project scope", async () => {
  const original = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async url => { requests.push(String(url)); return { ok: true, json: async () => ({ observations: [{ id: 1, title: "synthetic" }] }) }; };
  try {
    const base = { baseUrl: "http://127.0.0.1:1", query: "synthetic", limit: 5, settings: {} };
    for (const cwd of [undefined, "", " "]) for (const scope of ["project", "project-then-all"]) {
      assert.deepEqual(await findCandidates({ ...base, cwd, scope }), { rows: [], project: null });
    }
    assert.equal(requests.length, 0);
    assert.equal((await findCandidates({ ...base, cwd: "", scope: "all" })).rows.length, 1);
    assert.equal(new URL(requests[0]).searchParams.has("projects"), false);
  } finally { globalThis.fetch = original; }
});
