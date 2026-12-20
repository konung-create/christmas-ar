import * as T from "three";
import { createFraming } from "./framing.js";
import { createMedia } from "./cinema-media.js";
import {
  paint,
  haze,
  mist,
  sun,
  dial,
  crystal,
  layer,
  particles,
  tau,
} from "./cinema-art.js";
const { sin, cos, min, max } = Math;
const sat = (x) => min(1, max(0, x));
export function createCinema(video) {
  const root = new T.Group(),
    world = new T.Group(),
    fit = createFraming();
  root.add(world);
  const media = createMedia();
  world.add(media.actor);
  const soft = paint(96, haze),
    fog = paint(256, mist);
  const dark = layer(world, soft, 0x04112a, 1.58, 1.63, -0.12, 0, true);
  const rim = layer(world, soft, 0x539dff, 1.31, 1.37, -0.08, 1);
  const gold = layer(world, soft, 0xff963a, 0.79, 0.92, -0.06, 1);
  gold.position.set(0.22, 0.2, -0.06);
  const shadow = layer(world, soft, 0x090915, 1.04, 0.179, 0.002, 2, true);
  const contact = layer(world, soft, 0x100a0c, 0.63, 0.051, 0.003, 2, true);
  const ray = layer(world, paint(512, sun), 0xffcf73, 1.75, 1.75, -0.04, 2);
  const ring = layer(world, paint(768, dial), 0xffffff, 1.06, 1.06, 0.023, 3);
  const fogs = [0, 1, 2].map((i) =>
    layer(
      world,
      fog,
      0xb3d9fa,
      1.75,
      0.41,
      i === 0 ? -0.03 : 0.16,
      i === 0 ? 2 : 5,
      true,
    ),
  );
  const bloom = layer(world, soft, 0xffc071, 0.39, 0.39, 0.065, 4);
  const flare = layer(world, soft, 0xffdfa1, 0.95, 0.029, 0.067, 4);
  const core = layer(world, soft, 0xfff8d7, 0.093, 0.092, 0.069, 5);
  const flake = crystal();
  world.add(flake);
  const nearSnow = particles(world, soft, 40, 0xc3e6ff, 0.076, 7);
  const snow = particles(world, soft, 260, 0xe9f8ff, 0.021, 5);
  const embers = particles(world, soft, 220, 0xffc05e, 0.024, 6);
  const silk = particles(world, soft, 540, 0xffe9ad, 0.014, 5);
  const frost = particles(world, soft, 90, 0xa5ecff, 0.026, 6);
  let elapsed = 0,
    previous = -1,
    scale = 1,
    scene = 0,
    ambient = 1,
    tint = 0,
    nextSample = 0;
  const sample = document.createElement("canvas");
  sample.width = sample.height = 4;
  const ctx = sample.getContext("2d", { willReadFrequently: true });
  function lighting() {
    if (video.readyState < 2 || elapsed < nextSample) return;
    nextSample = elapsed + 0.8;
    ctx.drawImage(video, 0, 0, 4, 4);
    const a = ctx.getImageData(0, 0, 4, 4).data;
    let l = 0,
      w = 0;
    for (let i = 0; i < 64; i += 4) {
      l += (a[i] + 2 * a[i + 1] + a[i + 2]) / 4;
      w += a[i] - a[i + 2];
    }
    ambient = ambient * 0.68 + (0.83 + (0.29 * l) / 4080) * 0.32;
    tint = tint * 0.7 + 0.3 * T.MathUtils.clamp(w / 13000, -0.07, 0.07);
  }
  function clear() {
    previous = -1;
    elapsed = nextSample = 0;
    media.pause();
    document.querySelector("#caption").hidden = true;
  }
  function update(date, story, level, floor, requested, dt, camera, area) {
    scene = story.target;
    if (scene !== previous) {
      clear();
      previous = scene;
    }
    elapsed += dt;
    const t = elapsed,
      star = scene === 1,
      clock = scene === 3,
      hero = !star && !clock;
    const strength = sat(t * 1.35),
      phase = t % 9,
      rise = sat((phase - 1.6) / 1.6),
      burst = sat((phase - 6) * 1.6);
    // Launch from the tip of the staff and arc over the shoulder to the palm.
    const flight = sat((phase - 1.6) / 1.9);
    const handX = -0.197 + 0.429 * flight;
    const handY =
      0.451 -
      0.224 * flight +
      0.13 * sin(Math.PI * flight) +
      0.015 * sin(3 * t) * flight;
    const profile = [0.39, 0.7, 1][level];
    world.scale.setScalar(requested);
    world.rotation.x = 0;
    world.position.set(0, 0, 0);
    scale = camera ? fit(world, camera, area, floor, requested) : requested;
    // Keep the real star and clock centred on their actual plane.
    if (camera && !hero) world.position.set(0, 0, 0.006);
    const unit = root.parent.matrix.elements;
    const factor = scale * Math.hypot(unit[0], unit[1], unit[2]);
    if (camera && hero) lighting();
    media.update(hero, t, t, ambient, tint);
    dark.material.opacity = strength * (hero ? 0.75 : 0.29);
    rim.material.opacity = strength * (star ? 0.17 : 0.56);
    gold.material.opacity = strength * (clock ? 0.16 : 0.45);
    shadow.visible = contact.visible = hero;
    shadow.position.set(-0.018, -0.446, 0.002);
    contact.position.set(0, -0.449, 0.003);
    contact.material.opacity = strength * 0.96;
    shadow.material.opacity = strength * (1.36 - ambient * 0.5);
    ring.visible = clock;
    ring.material.opacity = strength;
    ring.scale.setScalar(1 + 0.22 * (1 - strength));
    ray.visible = star || hero;
    ray.rotation.z = star ? 0.026 * sin(0.6 * t) : t * 0.052;
    ray.material.opacity = strength * (star ? 0.69 + 0.18 * sin(3 * t) : 0.21);
    ray.position.y = star ? 0.017 : 0.12;
    const angle = t * 0.72;
    const x = hero ? -0.197 : clock ? 0.489 * sin(angle) : 0;
    const y = hero ? 0.451 : clock ? 0.489 * cos(angle) : 0.017;
    for (const s of [bloom, core, flare]) {
      s.position.x = x;
      s.position.y = y;
      s.material.opacity = strength * (0.85 + 0.14 * sin(t * 4.8));
      s.scale.setScalar(star ? 1.28 + 0.22 * sin(t * 2.7) : clock ? 0.8 : 1);
    }
    flake.visible = hero && !media.video && rise > 0 && burst < 1;
    if (hero && media.video)
      bloom.visible = core.visible = flare.visible = false;
    else bloom.visible = core.visible = flare.visible = true;
    flake.scale.setScalar(0.095 * rise * (1 - burst));
    flake.rotation.set(0.24 * sin(2 * t), 0.78 * sin(t * 1.8), 0.82 * t);
    flake.position.set(handX, handY, 0.12);
    fogs.forEach((f, i) => {
      f.visible = i <= level;
      f.position.x = 0.155 * sin(t * 0.39 + i * 2);
      f.position.y =
        (hero ? -0.378 : -0.425) + 0.038 * sin(t * 0.73 + i * 3) + i * 0.033;
      f.material.opacity = strength * (i === 0 ? 0.73 : 0.45);
      f.rotation.z = 0.074 * sin(t * 0.48 + i);
    });
    const drift = (b, i) => {
      const u = (i * 0.382 + 0.071 * t * (1 + 0.4 * sin(i * 25))) % 1;
      b.setXYZ(
        i,
        1.64 * (((i * 0.618 + t * 0.017) % 1) - 0.5) + 0.07 * sin(t + i),
        0.74 - 1.41 * u,
        0.21 * sin(i * 777) + 0.086,
      );
    };
    snow(Math.floor(260 * profile), factor, 0.83, drift);
    nearSnow(Math.floor(38 * profile), factor, 0.37, drift);
    embers(Math.floor(220 * profile), factor, strength * 0.98, (b, i) => {
      const u = (i * 0.618 + t * 0.215) % 1,
        a = i * 77 + t * 0.31;
      const r = 0.055 + u * (0.65 + 0.14 * sin(26 * i));
      if (star) b.setXYZ(i, r * sin(a), r * cos(a) + 0.017, 0.11 * sin(i + t));
      else if (clock)
        b.setXYZ(
          i,
          (0.48 + 0.034 * cos(i * 27)) * sin(angle - u * 2.9),
          (0.48 + 0.034 * cos(i * 27)) * cos(angle - u * 2.9),
          0.09,
        );
      else
        b.setXYZ(
          i,
          0.39 * cos(a) * (0.8 + 0.24 * u),
          -0.49 + u * 1.02,
          0.08 + 0.14 * sin(a),
        );
    });
    silk(Math.floor(540 * profile), factor, strength * 0.59, (b, i, n) => {
      const u = i / n,
        lane = i % 3,
        a = t * 1.23 - u * 4.9 + lane * 2.094;
      const r = 0.441 + 0.025 * sin(9 * u + 3 * t) + 0.003 * cos(i * 36);
      if (hero) {
        const f = (t * 0.19 + 0.22 * lane - 0.46 * u + 1) % 1;
        b.setXYZ(i, 0.396 * cos(a), -0.46 + f * 0.94, 0.22 * sin(a));
      } else if (star) {
        b.setXYZ(
          i,
          r * cos(a),
          0.21 * sin(a) + 0.235 * cos(a) * cos(t * 0.65 + lane),
          0.17 * sin(a),
        );
      } else {
        b.setXYZ(i, r * sin(a), r * cos(a), 0.08 * sin(0.9 * t + lane));
      }
    });
    frost(
      Math.floor(90 * profile),
      factor,
      hero
        ? media.video
          ? 0
          : rise * (1 - sat(phase - 6.5))
        : strength * 0.84,
      (b, i) => {
        const a = 2.4 * i + t,
          r = 0.113 + 0.023 * sin(i * 33 + t) + burst * (0.18 + 0.16 * cos(i));
        if (hero)
          b.setXYZ(
            i,
            handX + r * cos(a) * rise,
            handY + r * sin(a) * rise - burst * 0.18,
            0.12,
          );
        else {
          const k = clock ? ((i % 12) * tau) / 12 : ((i % 5) * tau) / 5,
            d = clock
              ? 0.41 + 0.075 * ((i * 0.418 + t * 0.43) % 1)
              : 0.081 + 0.51 * ((i * 0.418 + t * 0.23) % 1);
          b.setXYZ(i, d * sin(k), d * cos(k), 0.035);
        }
      },
    );
  }
  return {
    root,
    update,
    clear,
    media,
    get scale() {
      return scale;
    },
    get character() {
      return media.actor.visible ? media.actor : null;
    },
    get label() {
      return scene === 1
        ? "Звезда · Золотая корона"
        : scene === 3
          ? "Часы · Кольцо времени"
          : media.video
            ? "Дед Мороз · видео"
            : "Дед Мороз · Ледяной кристалл";
    },
  };
}
