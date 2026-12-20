import test from "node:test";
import assert from "node:assert/strict";
import { angles } from "../src/time.js";
for (const [hour, m, s, ms, expected] of [
  [0, 0, 0, 0, [0, 0, 0]],
  [12, 0, 0, 0, [0, 0, 0]],
  [15, 30, 0, 0, [105, 180, 0]],
  [6, 15, 30, 500, [187.7541666667, 93.05, 183]],
]) {
  test([hour, m, s, ms].join(":"), () => {
    angles(new Date(2026, 11, 25, hour, m, s, ms)).forEach((a, i) =>
      assert.ok(Math.abs((a * 180) / Math.PI + expected[i]) < 1e-6),
    );
  });
}
