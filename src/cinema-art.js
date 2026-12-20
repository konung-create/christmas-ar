import * as T from "three";
const { sin, cos, PI } = Math;
export const tau = 2 * PI;
export function paint(size, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.translate(size / 2, size / 2);
  g.scale(size / 2, size / 2);
  draw(g);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function haze(g) {
  const gradient = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [p, a] of [
    [0, 1],
    [0.12, 0.8],
    [0.34, 0.4],
    [0.65, 0.095],
    [1, 0],
  ])
    gradient.addColorStop(p, "rgba(255,255,255," + a + ")");
  g.fillStyle = gradient;
  g.fillRect(-1, -1, 2, 2);
}
export function mist(g) {
  let seed = 127;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 230; i++) {
    const x = rand() * 1.5 - 0.75;
    const y = (rand() - 0.5) * 0.8 + 0.135 * sin(7 * x);
    g.save();
    g.globalAlpha = (0.048 + 0.23 * rand()) * (1 - Math.abs(x));
    g.translate(x, y);
    g.scale(0.05 + 0.22 * rand(), 0.1 + 0.36 * rand());
    haze(g);
    g.restore();
  }
}
export function sun(g) {
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 125; i++) {
    const a = i * 2.39996,
      r = i % 5 === 0 ? 0.97 : 0.35 + 0.34 * sin(i * 35);
    g.save();
    g.rotate(i < 5 ? (i * tau) / 5 : a);
    g.scale(i < 5 ? 0.07 : 0.003 + 0.027 * (i % 4), i < 5 ? 1 : r);
    g.globalAlpha = i < 5 ? 0.97 : 0.19;
    haze(g);
    g.restore();
  }
}
export function dial(g) {
  g.strokeStyle = "#ffe09a";
  g.fillStyle = "#fff0bd";
  g.shadowBlur = 6;
  g.shadowColor = "#ee9928";
  for (const r of [0.737, 0.754, 0.903, 0.933]) {
    g.lineWidth = r === 0.903 ? 0.006 : 0.002;
    g.beginPath();
    g.arc(0, 0, r, 0, tau);
    g.stroke();
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold .086px Georgia";
  for (let i = 0; i < 120; i++) {
    const major = i % 10 === 0;
    g.fillRect(-0.002, -0.99, 0.004, major ? 0.083 : i % 2 ? 0.014 : 0.029);
    if (major) {
      g.save();
      g.translate(0, -0.833);
      g.scale(0.001, 0.001);
      g.font = "bold 80px Georgia";
      g.fillText(
        [
          "XII",
          "I",
          "II",
          "III",
          "IV",
          "V",
          "VI",
          "VII",
          "VIII",
          "IX",
          "X",
          "XI",
        ][i / 10],
        0,
        0,
      );
      g.restore();
    }
    g.rotate(tau / 120);
  }
}
export function crystal() {
  const shape = new T.Shape();
  // Six feathered branches extruded together into one draw call.
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    const points = [
      [0.16, 0.045],
      [0.35, 0.24],
      [0.43, 0.2],
      [0.29, 0.047],
      [0.52, 0.04],
      [0.7, 0.225],
      [0.78, 0.18],
      [0.66, 0.044],
      [0.87, 0.046],
      [1, 0],
      [0.87, -0.046],
      [0.66, -0.044],
      [0.78, -0.18],
      [0.7, -0.225],
      [0.52, -0.04],
      [0.29, -0.047],
      [0.43, -0.2],
      [0.35, -0.24],
      [0.16, -0.045],
    ];
    for (const [x, y] of points) {
      const u = x * cos(a) + y * sin(a),
        v = -x * sin(a) + y * cos(a);
      if (!i && x === 0.16 && y > 0) shape.moveTo(u, v);
      else shape.lineTo(u, v);
    }
  }
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.046,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  return new T.Mesh(
    geo,
    new T.MeshPhongMaterial({
      color: 0xbcecff,
      emissive: 0x264373,
      specular: 0xffffff,
      shininess: 25,
      flatShading: true,
    }),
  );
}
export function layer(world, tex, color, w, h, z, order, normal = false) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: tex,
      color,
      transparent: true,
      depthWrite: false,
      blending: normal ? T.NormalBlending : T.AdditiveBlending,
    }),
  );
  m.position.z = z;
  m.renderOrder = order;
  world.add(m);
  return m;
}
export function particles(world, map, n, color, size, order) {
  const geo = new T.BufferGeometry();
  const buf = new T.BufferAttribute(new Float32Array(3 * n), 3);
  buf.setUsage(T.DynamicDrawUsage);
  geo.setAttribute("position", buf);
  const points = new T.Points(
    geo,
    new T.PointsMaterial({
      map,
      color,
      size,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = order;
  world.add(points);
  return (count, scale, opacity, move) => {
    geo.setDrawRange(0, count);
    points.material.size = size * scale;
    points.material.opacity = opacity;
    for (let i = 0; i < count; i++) move(buf, i, count);
    buf.needsUpdate = true;
  };
}
