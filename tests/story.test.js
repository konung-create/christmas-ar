import test from "node:test";
import assert from "node:assert/strict";
import { Story, Midnight, cast, effects, levels, intro } from "../src/show.js";
import { actor } from "../src/cast.js";
import { dispose } from "../src/sculpt.js";

test("First minute, random continuation and no adjacent repeats", () => {
  const s = new Story();
  s.reset(true);
  for (let id = 0; id < cast.length; id++) {
    assert.equal(s.id, id);
    assert.equal(s.mode, "intro");
    s.advance(intro[id]);
  }
  assert.equal(s.time, 55);
  assert.equal(s.mode, "random");
  for (let i = 0; i < 2000; i++) {
    const prev = s.id;
    s.advance(s.duration);
    assert.notEqual(s.id, prev);
    assert.ok(s.id >= 0 && s.id < cast.length + effects.length);
    assert.equal(s.mode, "random");
  }
});
test("Full rehearsal, interruptions, frozen tracking and reset", () => {
  const s = new Story();
  s.party();
  s.advance(153);
  assert.equal(s.mode, "party");
  s.advance(1);
  assert.equal(s.mode, "random");
  for (let id = 0; id < cast.length + effects.length; id++) {
    s.call(id);
    s.advance(0);
    assert.equal(s.id, id);
    assert.equal(s.age, 0);
    s.advance(12);
    assert.equal(s.mode, "random");
  }
  s.reset(false);
  s.advance(86400);
  assert.equal(s.mode, "clock");
  assert.equal(s.id, -1);
});
test("Local midnight is independent of rehearsal, once per date", () => {
  const m = new Midnight();
  const check = (day, hour, min) => m.check(new Date(2026, 11, day, hour, min));
  assert.equal(check(31, 12, 0), false);
  assert.equal(check(31, 23, 59), false);
  assert.equal(check(32, 0, 0), true);
  assert.equal(check(32, 0, 0), false);
  assert.equal(check(32, 21, 59), false);
  assert.equal(check(33, 0, 0), true);
  assert.equal(check(34, 8, 0), false);
});
for (const profile of levels)
  for (const [id, name] of cast.entries()) {
    test(
      name + " / " + profile.segments + " segments: geometry, motion, disposal",
      () => {
        const a = actor(id, profile.segments);
        const matrices = () => {
          a.root.updateMatrixWorld(true);
          const values = [];
          a.root.traverse((o) => {
            if (o.isMesh) values.push(...o.matrixWorld.elements);
          });
          return values;
        };
        a.pose(0.1);
        const before = matrices();
        a.pose(1.38);
        const after = matrices();
        assert.ok(after.every(Number.isFinite));
        assert.notDeepEqual(before, after);
        let count = 0,
          freed = 0,
          tris = 0;
        a.root.traverse((o) => {
          if (!o.isMesh) return;
          count++;
          const geo = o.geometry;
          tris += geo.attributes.position.count / 3;
          for (const a of Object.values(geo.attributes))
            assert.ok(a.array.every(Number.isFinite));
          geo.computeBoundingBox();
          assert.ok(geo.boundingBox.max.z > geo.boundingBox.min.z);
          geo.addEventListener("dispose", () => freed++);
        });
        assert.ok(count > 1 && count <= 16);
        assert.ok(tris > 500 && tris < 48000, "Triangle count " + tris);
        dispose(a.root);
        assert.equal(count, freed);
      },
    );
  }
