import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { homeHash, loadHome } from "../src/home-pack.js";

const data = readFileSync("public/winter-home.mind");
test("Only the approved pack can ship", () => {
  assert.equal(createHash("sha256").update(data).digest("hex"), homeHash);
  assert.equal(data.length, 676264);
});
function mock(
  t,
  { hit, response = data, denied = false, writable = true } = {},
) {
  const calls = [];
  const cache = {
    async match() {
      return hit && new Response(hit);
    },
    async put(key, r) {
      if (!writable) throw Error("Quota");
      hit = await r.arrayBuffer();
    },
  };
  const old = globalThis.caches;
  globalThis.caches = {
    async open() {
      if (denied) throw Error("Storage blocked");
      return cache;
    },
  };
  t.after(() => {
    if (old) globalThis.caches = old;
    else delete globalThis.caches;
  });
  t.mock.method(globalThis, "fetch", async (url) => {
    calls.push(url);
    return new Response(response);
  });
  return calls;
}
test("Bad cache refetched once, then reused", async (t) => {
  const calls = mock(t, { hit: "broken" });
  for (let i = 0; i < 2; i++)
    assert.deepEqual(Buffer.from(await loadHome()), data);
  assert.deepEqual(calls, ["./winter-home.mind?v=" + homeHash.slice(0, 16)]);
});
test("Invalid download is not cached", async (t) => {
  const calls = mock(t, { response: "not a pack" });
  for (let i = 0; i < 2; i++) await assert.rejects(loadHome(), /checksum/);
  assert.equal(calls.length, 2);
});
for (const options of [{ denied: true }, { writable: false }]) {
  test("Storage failure still loads " + JSON.stringify(options), async (t) => {
    mock(t, options);
    assert.deepEqual(Buffer.from(await loadHome()), data);
  });
}
