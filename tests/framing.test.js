import test from "node:test";
import assert from "node:assert/strict";
import { Group, PerspectiveCamera, Vector3 } from "three";
import { createFraming } from "../src/framing.js";
import { Story } from "../src/show.js";

for (const floor of [false, true])
  for (const landscape of [false, true]) {
    test(
      "Keep subjects in camera view " +
        (floor ? "floor" : "wall") +
        " " +
        (landscape ? "landscape" : "portrait"),
      () => {
        const ar = new Group(),
          world = new Group();
        ar.add(world);
        ar.scale.setScalar(900);
        const camera = new PerspectiveCamera(
          45,
          landscape ? 800 / 360 : 360 / 800,
          10,
          100000,
        );
        const area = landscape
          ? { left: -0.94, right: 0.08, top: 0.65, bottom: -0.93 }
          : { left: -0.94, right: 0.94, top: 0.51, bottom: -0.53 };
        const fit = createFraming();
        for (const x of [-0.35, 0, 0.35])
          for (const tilt of [0, 0.38, 0.77])
            for (const scale of [0.5, 1, 1.7]) {
              ar.position.set(x * 900, 70, -2120);
              ar.rotation.set(floor ? -tilt : 0, floor ? 0 : tilt, 0.11);
              const actual = fit(world, camera, area, floor, scale);
              assert.ok(actual > 0.23 && actual <= scale);
              world.updateWorldMatrix(true, false);
              for (const px of [-0.5, 0.54])
                for (const py of [-0.41, 0.48])
                  for (const pz of [-0.08, 0.27]) {
                    const p = new Vector3(px, py, pz)
                      .applyMatrix4(world.matrixWorld)
                      .project(camera);
                    assert.ok(
                      p.x >= area.left &&
                        p.x <= area.right &&
                        p.y >= area.bottom &&
                        p.y <= area.top &&
                        p.z >= -1 &&
                        p.z <= 1,
                    );
                  }
            }
      },
    );
  }
test("Diagnostic override stays and exits on manual command", () => {
  const s = new Story();
  s.reset(true);
  s.force();
  s.advance(300);
  assert.equal(s.name, "Дед Мороз");
  assert.equal(s.mode, "test");
  s.call(0);
  assert.equal(s.name, "Заяц");
  assert.equal(s.mode, "manual");
});
