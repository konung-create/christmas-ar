import test from "node:test";
import assert from "node:assert/strict";
import { Story, scenes, cast } from "../src/show.js";
import { readdirSync, readFileSync } from "node:fs";

for (const [index, title] of scenes.map((s) => s.title).entries()) {
  test("Scene and restart: " + title, () => {
    const s = new Story();
    s.reset(true, index);
    const first = [0, 6, 5, 4][index];
    assert.equal(s.id, first);
    const seen = new Set();
    while (s.mode === "intro") {
      seen.add(s.id);
      s.advance(s.duration);
    }
    assert.equal(s.mode, "random");
    assert.equal(s.time, 55);
    assert.equal(seen.size, cast.length);
    s.call(3);
    s.reset(true);
    assert.equal(s.id, first);
    s.party();
    s.advance(154);
    assert.equal(s.mode, "random");
    s.reset(false, 0);
    assert.equal(s.target, 0);
  });
}
test("Only approved image and two target packages are distributed", () => {
  assert.deepEqual(
    readdirSync("public", { recursive: true })
      .filter((n) => /\.(mind|png|jpg|webp)$/i.test(n))
      .sort(),
    ["marker.png", "targets.mind", "winter-home.mind"],
  );
  for (const v of ["0.2.1", "0.3.0", "0.4.0", "0.4.1"]) {
    const html = readFileSync("public/v" + v + ".html", "utf8");
    assert.ok(html.includes("v" + v));
    for (const [, asset] of html.matchAll(/"\.\/(assets\/[^"]+)"/g))
      assert.ok(readFileSync("public/" + asset).length);
  }
});
