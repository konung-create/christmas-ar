import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { Quality, presets } from "../src/quality.js";
import { rig } from "../src/rig.js";
import { dispose } from "../src/sculpt.js";
import * as T from "three";

test("Stable HTML references a complete immutable asset set", () => {
  const html = readFileSync("public/v0.2.1.html", "utf8");
  assert.match(html, /v0\.2\.1/);
  for (const [, asset] of html.matchAll(/"\.\/(assets\/[^"]+)"/g))
    assert.ok(existsSync("public/" + asset));
  assert.ok(existsSync("public/assets/tracking-CHU_Yahr.js"));
});
test("Adaptive profile ignores isolated slow frames and never oscillates", () => {
  const q = new Quality();
  q.reset(2);
  function sample(n, dt) {
    for (let i = 0; i < n; i++) q.sample(dt);
  }
  sample(30, 0.1);
  assert.equal(q.level, 2);
  sample(100, 1 / 30);
  assert.equal(q.level, 2);
  sample(75, 0.1);
  assert.equal(q.level, 1);
  sample(85, 0.1);
  assert.equal(q.level, 0);
  sample(180, 1 / 30);
  assert.equal(q.level, 0);
  assert.ok(presets.room > presets.tree && presets.tree > presets.theatre);
});
for (const [id, file] of [
  [0, "arctic-hare"],
  [1, "snowman"],
  [6, "snowy-owl"],
]) {
  test(file + " native GLB: textures, skin weights and animated pose", () => {
    const data = readFileSync("public/models/" + file + ".glb");
    assert.equal(data.toString("ascii", 0, 4), "glTF");
    const json = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)));
    assert.equal(json.images.length, 3);
    assert.ok(json.images.every((i) => i.bufferView !== undefined));
    const a = json.accessors[json.meshes[0].primitives[0].attributes.POSITION];
    const v = json.bufferViews[a.bufferView];
    const g = new T.BufferGeometry();
    const offset =
      data.byteOffset +
      28 +
      data.readUInt32LE(12) +
      (v.byteOffset || 0) +
      (a.byteOffset || 0);
    assert.equal(a.componentType, 5126);
    g.setAttribute(
      "position",
      new T.BufferAttribute(
        new Float32Array(data.buffer, offset, 3 * a.count),
        3,
      ),
    );
    const model = rig(new T.Mesh(g, new T.MeshStandardMaterial()), id);
    const skinned = model.root.children[0];
    assert.ok(skinned.isSkinnedMesh);
    const w = g.attributes.skinWeight;
    for (let i = 0; i < a.count; i++)
      assert.ok(
        Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1) < 1e-5,
      );
    function sample(t) {
      model.pose(t);
      model.root.updateMatrixWorld(true);
      skinned.skeleton.update();
      return Array.from(skinned.skeleton.boneMatrices);
    }
    assert.notDeepEqual(sample(0.2), sample(3.2));
    dispose(model.root);
  });
}
