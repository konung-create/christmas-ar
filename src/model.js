import { scenes } from "./show.js";
import { portalDetail } from "./north.js";
import { createFraming } from "./framing.js";
import * as T from "three";
import { actor } from "./cast.js";
import { studio, dispose } from "./sculpt.js";
import { dial } from "./dial.js";
import { levels } from "./show.js";
const { sin, cos, PI } = Math;
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d"),
    f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [p, a] of [
    [0, 1],
    [0.12, 0.85],
    [0.31, 0.33],
    [1, 0],
  ])
    f.addColorStop(p, "rgba(255,255,255," + a + ")");
  g.fillStyle = f;
  g.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
function lights(parent, map, color, x, y, z, size) {
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  o.position.set(x, y, z);
  o.scale.setScalar(size);
  parent.add(o);
  return o;
}
function forest() {
  const { joint, rod, oval, add, hoop, finish } = studio(14);
  const land = joint(),
    gate = joint(land, 0.19, 0.021, -0.08);

  for (const [color, y, w, h] of [
    [0x542a20, -0.44, 0.507, 0.064],
    [0xe3ad5a, -0.465, 0.509, 0.009],
    [0x985732, -0.431, 0.523, 0.024],
    [0xffce73, -0.415, 0.529, 0.011],
  ]) {
    add(
      land,
      new T.CylinderGeometry(w, w * 0.984, h, 56),
      color,
      0,
      y,
      0,
      1,
      1,
      0.452,
    );
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * PI) / 16;
    oval(land, 0xf5c478, 0.52 * sin(a), -0.449, 0.233 * cos(a), 0.008);
  }
  oval(land, 0x93bdde, 0, -0.41, 0, 0.546, 0.026, 0.24);
  oval(land, 0xe5faff, 0, -0.396, 0, 0.556, 0.071, 0.252);
  function fir(p, x, y, z, h) {
    rod(p, 0x673323, [x, y, z], [x, y + h * 0.8, z], h * 0.041);
    for (let i = 0; i < 4; i++) {
      const Y = y + h * (0.12 + i * 0.163),
        w = h * (0.239 - i * 0.038);
      rod(
        p,
        i % 2 ? 0x13505b : 0x1a665f,
        [x, Y, z],
        [x, Y + 0.368 * h, z],
        w,
        0.002,
      );
      rod(
        p,
        0xc3eeff,
        [x, Y + h * 0.072, z],
        [x, Y + 0.395 * h, z],
        w * 0.86,
        0.001,
      );
    }
  }
  for (const s of [-1, 1]) {
    fir(land, 0.438 * s, -0.388, -0.045, 0.34);
    fir(land, 0.506 * s, -0.4, 0.02, 0.217);
    fir(land, 0.369 * s, -0.39, 0.113, 0.144);
    for (let i = 0; i < 8; i++)
      oval(
        land,
        i % 3 ? 0xffcb53 : 0xbd1929,
        s * (0.432 + 0.042 * sin(5 * i)),
        -0.31 + 0.019 * i,
        0.014,
        0.012,
      );
  }
  for (let i = 0; i < 13; i++)
    oval(
      land,
      0xf5feff,
      i * 0.063 - 0.378,
      -0.379 + 0.014 * sin(i * 3),
      0.173,
      0.086,
      0.036 + 0.009 * cos(i),
      0.064,
    );
  oval(gate, 0x142752, 0, 0, -0.073, 0.328, 0.333, 0.028);
  oval(gate, 0xffe6a1, 0.115, 0.139, -0.04, 0.062, 0.062, 0.012);

  for (let i = 0; i < 40; i++) {
    const a = i * 2.39996,
      r = 0.294 * Math.sqrt(i / 40);
    oval(
      gate,
      0xe1ffff,
      r * sin(a),
      r * cos(a),
      -0.036,
      0.003 + (i % 5) * 0.0007,
    );
  }
  for (let i = 0; i < 14; i++) {
    const x = (i % 2 ? 1 : -1) * (0.093 + 0.17 * Math.abs(sin(i * 2.39))),
      y = -Math.sqrt(0.32 ** 2 - x * x);
    fir(
      gate,
      x,
      y,
      -0.021 + 0.006 * i,
      0.12 + 0.216 * (0.5 + 0.5 * cos(i * 4)),
    );
  }
  // Lit windows and snow-covered roofs beyond the foreground trees.
  for (const [x, y, z, k] of [
    [-0.051, -0.156, 0.009, 0.92],
    [0.044, -0.172, 0.019, 1.13],
  ]) {
    add(
      gate,
      new T.BoxGeometry(0.091 * k, 0.077 * k, 0.067 * k),
      0x87331e,
      x,
      y,
      z,
    );
    for (const s of [-1, 1]) {
      add(
        gate,
        new T.BoxGeometry(0.081 * k, 0.016, 0.093 * k),
        0xe2f8ff,
        x + s * 0.029 * k,
        y + 0.053 * k,
        z,
        1,
        1,
        1,
        -s * 0.59,
      );
      add(
        gate,
        new T.BoxGeometry(0.017, 0.028, 0.009),
        0xffb93c,
        x + s * 0.021,
        y,
        z + 0.035 * k,
      );
    }
  }
  oval(gate, 0xdafbff, 0, -0.247, 0.044, 0.211, 0.065, 0.028);
  for (let i = 0; i < 2; i++)
    hoop(gate, i ? 0x83ffeb : 0xffba57, 0, 0, 0.04, 0.329 + i * 0.018, 0.008);
  finish();
  return { land, gate };
}
export function createModel() {
  const root = new T.Group(),
    world = new T.Group(),
    clock = dial(),
    { land, gate } = forest();
  root.add(world);
  world.add(clock.root, land);
  const map = glowTexture(),
    halo = lights(world, map, 0x4abfeb, 0, 0, -0.18, 1.58);
  const shine = lights(clock.root, map, 0xffbe53, 0, 0, 0.11, 0.24);
  const portalLights = Array.from({ length: 13 }, () =>
    lights(gate, map, 0x61ffda, 0, 0, 0.1, 0.152),
  );

  const lanterns = Array.from({ length: 6 }, (_, i) =>
    lights(
      land,
      map,
      i % 2 ? 0xffaf29 : 0x92ffff,
      (i < 3 ? -1 : 1) * (0.412 + 0.03 * (i % 3)),
      -0.24 + 0.055 * cos(i * 4),
      0.048,
      0.09,
    ),
  );
  const snowGeo = new T.BufferGeometry(),
    sparkGeo = new T.BufferGeometry();
  const limit = levels[2];
  function points(geo, num, color, size) {
    const a = new T.BufferAttribute(new Float32Array(3 * num), 3).setUsage(
      T.DynamicDrawUsage,
    );
    geo.setAttribute("position", a);
    const p = new T.Points(
      geo,
      new T.PointsMaterial({
        color,
        map,
        size,
        transparent: true,
        depthWrite: false,
      }),
    );
    p.frustumCulled = false;
    world.add(p);
    return p;
  }
  const flakes = points(snowGeo, limit.snow, 0xe7fbff, 0.019),
    sparks = points(sparkGeo, limit.sparks, 0xffda73, 0.038);
  sparks.material.blending = T.AdditiveBlending;
  const curtain = new T.BufferGeometry(),
    strip = [],
    colors = [];
  for (let i = 0; i <= 70; i++) {
    for (let k = 0; k < 3; k++) {
      const c = new T.Color(k === 2 ? 0x6333dc : 0x11ffac);
      colors.push(c.r, c.g, c.b, (k === 1 ? 0.59 : 0) * sin((PI * i) / 70));
    }
    if (i)
      for (let k = 0; k < 2; k++) {
        const a = i * 3 + k;
        strip.push(a - 3, a - 2, a, a, a - 2, a + 1);
      }
  }
  curtain.setIndex(strip);
  curtain.setAttribute(
    "position",
    new T.BufferAttribute(new Float32Array(213 * 3), 3),
  );
  curtain.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
  const aurora = new T.Mesh(
    curtain,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
  );
  aurora.frustumCulled = false;
  world.add(aurora);
  const animateGate = portalDetail(gate);
  const shade = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      color: 0x193458,
      map,
      transparent: true,
      opacity: 0.59,
      depthWrite: false,
    }),
  );
  shade.rotation.x = -Math.PI / 2 + 0.24;
  world.add(shade);
  const fit = createFraming();
  let pending = null;
  async function upgrade(id, signal, name) {
    try {
      const { loadActor } = await import("./rig.js");
      signal.throwIfAborted();
      const detail = await loadActor(id, signal, quality);
      if (signal.aborted) {
        dispose(detail.root);
        return;
      }
      detail.root.name = name;
      detail.root.userData.detail = true;
      detail.root.visible = false;
      dispose(current.root);
      current = detail;
      world.add(detail.root);
    } catch (error) {
      if (!signal.aborted)
        console.warn("Сохранена локальная модель", error.message);
    }
  }
  let effective = 1;
  let current = null,
    lastId = -1,
    quality = -1,
    mix = 0;
  function clear() {
    pending?.abort();
    pending = null;
    if (current) dispose(current.root);
    current = null;
    lastId = -1;
  }
  function update(date, story, level, floor, scale, dt, camera, area) {
    const { time: t, id, fx, fade, mode } = story,
      profile = levels[level],
      festive = mode === "party";
    const hero = id >= 0 && id < 7,
      portal = fx === 0;
    if (lastId !== id || level !== quality) {
      clear();
      quality = level;

      if (hero) {
        current = actor(id, profile.segments);
        current.root.name = story.name;
        world.add(current.root);
        if (level > 0 && [0, 1, 6].includes(id)) {
          pending = new AbortController();
          upgrade(id, pending.signal, story.name);
        }
      }
      lastId = id;
      snowGeo.setDrawRange(0, profile.snow);
      sparkGeo.setDrawRange(0, profile.sparks);
      // Positions are in marker widths, so compensate for scale in point size too.
    }
    world.rotation.x = floor ? PI / 2 - 0.16 : 0;
    world.scale.setScalar(scale);
    world.position.set(
      0,
      floor ? 0.065 : 0,
      floor ? 0.48 * scale : 0.16 * scale,
    );
    effective = camera ? fit(world, camera, area, floor, scale) : scale;
    const target = hero || portal ? 1 : 0;
    if (story.mode === "test") mix = 1;
    else mix += (target - mix) * (1 - Math.exp(-dt * 5));
    clock.update(date);
    clock.root.scale.setScalar(
      (camera ? 0.91 : 1.04) * (1 - mix) + 0.525 * mix,
    );
    clock.root.position.set(
      -0.244 * mix,
      0.058 + 0.049 * mix + 0.008 * sin(t * 1.7),
      0,
    );
    clock.root.rotation.y = 0.19 * mix;
    halo.material.color.setHex(scenes[story.target].color);
    halo.position.x = clock.root.position.x;
    shine.position.set(0.428 * sin(t * 0.79), 0.428 * cos(t * 0.79), 0.115);
    shine.material.opacity = 0.72 + 0.27 * sin(t * 3);

    lanterns.forEach(
      (s, i) => (s.material.opacity = 0.62 + 0.37 * cos(t * 3 + i * 8)),
    );
    gate.visible = portal;
    if (portal) {
      animateGate(t);
      gate.scale.setScalar(0.01 + fade * (0.91 + 0.017 * sin(2 * t)));
      gate.rotation.y = 0.108 * sin(t * 0.71);
      portalLights.forEach((s, i) =>
        s.position.set(
          0.34 * sin(t + (i * 2 * PI) / 13),
          0.34 * cos(t + (i * 2 * PI) / 13),
          0.083,
        ),
      );
    }
    shade.visible = !!current && level > 0;
    if (current) {
      current.root.visible = true;
      const fly = id === 3,
        walk = id === 0 || id === 2;
      const x =
        0.192 +
        (fly
          ? 0.127 * sin(t * 1.66)
          : walk
            ? 0.071 * sin(t * 1.9)
            : 0.022 * sin(t));
      current.root.position.set(
        story.mode === "test" ? 0.195 : x,
        fly ? -0.243 + 0.086 * sin(t * 2) : -0.352,
        story.mode === "test" ? 0.18 : 0.133,
      );
      current.root.scale.setScalar(
        (id === 6
          ? 0.54
          : id === 0
            ? 0.545
            : id === 2
              ? 0.55
              : fly
                ? 0.49
                : 0.634) * (story.mode === "test" ? 1 : 0.66 + 0.34 * fade),
      );
      current.root.rotation.y =
        id === 6 ? -0.07 + 0.12 * sin(t * 1.13) : -0.21 + 0.28 * sin(t * 1.62);
      current.pose(t);
      const lift = fly
        ? 0.17 + 0.082 * sin(t * 3)
        : id === 0
          ? 0.092 * Math.max(0, sin(3.2 * t))
          : 0;
      shade.position.set(current.root.position.x, -0.321, 0.109);
      shade.scale.set(0.49 + lift, 0.26 + lift, 0.1);
      shade.material.opacity = (0.71 - 2 * lift) * fade;
    }
    // MindAR uses pixel units in its camera space. Scale particles to the actual anchor.
    const unit = root.parent?.matrix.elements;
    const factor =
      effective * (unit ? Math.hypot(unit[0], unit[1], unit[2]) : 1);

    const storm = fx === 3;
    flakes.material.size = (storm ? 0.033 : 0.024) * factor;
    sparks.material.size = (festive ? 0.066 : 0.052) * factor;
    sparks.material.color.setHex(id === 4 ? 0x75edff : 0xffda73);
    const snow = snowGeo.attributes.position,
      stars = sparkGeo.attributes.position;

    for (let i = 0; i < profile.snow; i++) {
      const speed = 0.084 + 0.04 * sin(i * 15);
      snow.setXYZ(
        i,
        (((i * 0.618 + t * (storm ? 0.32 : 0.014)) % 1) - 0.5) * 1.32 +
          0.042 * sin(t * 2 + i),
        0.63 - ((i * 0.377 + t * speed * (storm ? 3 : 1)) % 1.14),
        0.28 * cos(i * 34),
      );
    }
    for (let i = 0; i < profile.sparks; i++) {
      let a = t * 0.95 + i * 2.4,
        r = 0.43 + 0.075 * cos(3 * i + t),
        x = r * sin(a),
        y = r * cos(a),
        z = 0.08 * sin(i) + 0.115;
      if (id === 6) {
        const orbit = (i / profile.sparks) * 2 * PI + t;
        x = 0.19 + 0.239 * cos(orbit);
        y = 0.09 + 0.193 * sin(orbit) + 0.041 * sin(3 * orbit + t);
        z = 0.11 + 0.146 * cos(orbit);
      } else if (id === 2 && i % 2) {
        const u = (i * 0.382 + 0.43 * t) % 1;
        x = 0.31 + 0.093 * u * sin(i + t);
        y = 0.083 + 0.35 * u;
        z = 0.085;
      } else if (id === 1 && i % 2) {
        x = 0.19 + (0.14 + 0.086 * cos(a)) * sin(a);
        y = -0.3 + 0.68 * ((t * 0.24 + i * 0.054) % 1);
        z = 0.1 + 0.19 * cos(a);
      } else if (id === 5 && i % 3) {
        const u = (t * 1.21 + i * 0.317) % 1;
        x = 0.38 + u * 0.16 * cos(i * 12);
        y = 0.316 + 0.19 * u * sin(i * 12) - 0.16 * u * u;
        z = 0.22;
      } else if (id === 0 && i % 2) {
        const u = (t * 1.02 + i * 0.2) % 1;
        x = 0.19 + sin(i) * u * 0.163;
        y = -0.313 + 0.146 * sin(u * PI);
        z = 0.19 + cos(i) * 0.047;
      } else if (id === 3 && i % 3 !== 0) {
        // Golden wake follows the mortar along its flight path.
        const lag = i / profile.sparks;
        x = 0.19 + 0.13 * sin((t - lag) * 1.66) - lag * 0.35;
        y =
          -0.16 + 0.086 * sin((t - lag) * 2) - lag * 0.114 + 0.03 * sin(i * 47);
        z = 0.186;
      } else if (id === 4) {
        // Two bands of frost wind around the clock.
        const b = t * 2 + i * 0.058;
        x = clock.root.position.x + 0.241 * cos(b + (i % 2) * PI);
        y = clock.root.position.y + 0.241 * sin(b + (i % 2) * PI);
        z = 0.113;
      } else if (fx === 2) {
        const u = (i * 0.123 + t * 0.71) % 1;
        x = 0.56 * sin(i * 77) + 0.25 - 0.64 * u;
        y = 0.62 - 1.09 * u;
      } else if (festive || fx === 1) {
        const u = (t * 0.88 + Math.floor(i / 14) * 0.337) % 1;
        x = 0.34 * sin(9 * Math.floor(i / 14)) + 0.28 * u * sin(i * 6.7);
        y = 0.279 + 0.28 * u * cos(i * 6.7) - 0.18 * u * u;
      }
      // Keep the scene signature behind the foreground character.
      if (story.target && mode === "intro" && i % 2 === 0) {
        const u = i / profile.sparks,
          angle = 2 * PI * u;
        if (story.target === 1) {
          // A pentagram traced continuously between five tips.
          const step = (u * 5 + t * 0.6) % 5;
          const a = (Math.floor(step) * 4 * PI) / 5,
            b = a + (4 * PI) / 5;
          const f = step % 1;
          x = 0.51 * ((1 - f) * sin(a) + f * sin(b));
          y = 0.04 + 0.51 * ((1 - f) * cos(a) + f * cos(b));
        } else if (story.target === 2) {
          x = 0.19 + 0.3 * cos(angle * 2 + t * 2);
          y = -0.4 + 0.91 * ((u + t * 0.19) % 1);
        } else {
          const tick = (Math.floor(u * 12) * PI) / 6;
          x = clock.root.position.x + 0.27 * sin(tick);
          y = clock.root.position.y + 0.27 * cos(tick);
        }
        z = -0.02;
      }
      stars.setXYZ(i, x, y, z);
    }
    snow.needsUpdate = stars.needsUpdate = true;
    aurora.visible = fx === 1 || festive;
    if (aurora.visible) {
      for (let i = 0; i <= 70; i++) {
        const x = i / 70 - 0.5,
          y = 0.305 + 0.056 * sin(x * 11 + t * 2) + 0.044 * cos(x * 21 + t);
        curtain.attributes.position.setXYZ(i * 3, x, y - 0.045, -0.18);
        curtain.attributes.position.setXYZ(i * 3 + 1, x, y, -0.185);
        curtain.attributes.position.setXYZ(
          i * 3 + 2,
          x,
          y + 0.17 + 0.068 * cos(x * 17 + t),
          -0.195,
        );
      }
      curtain.attributes.position.needsUpdate = true;
    }
    land.visible = mode !== "clock" || floor;
  }
  return {
    root,
    update,
    clear,
    get character() {
      return current?.root;
    },
    get scale() {
      return effective;
    },
  };
}
