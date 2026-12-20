import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Bake each rigid part into a single draw call. Joints stay independent.
export function studio(n) {
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 16,
    specular: 0x282421,
  });
  const groups = new Map();
  function joint(parent, x = 0, y = 0, z = 0) {
    const group = new T.Group();
    group.position.set(x, y, z);
    parent?.add(group);
    groups.set(group, []);
    return group;
  }
  function add(
    parent,
    geo,
    color,
    x,
    y,
    z,
    sx = 1,
    sy = 1,
    sz = 1,
    angle = 0,
    tilt = 0,
  ) {
    geo.scale(sx, sy, sz);
    geo.rotateX(tilt);
    geo.rotateZ(angle);
    geo.translate(x, y, z);
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.deleteAttribute("uv");
    const count = g.attributes.position.count,
      colors = new Float32Array(count * 3),
      c = new T.Color(color);
    for (let i = 0; i < count; i++) c.toArray(colors, 3 * i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    groups.get(parent).push(g);
  }
  function oval(p, c, x, y, z, w, h = w, d = w, r = 0, a = 0) {
    const m = w < 0.036 && h < 0.06 ? 8 : n;
    add(
      p,
      new T.SphereGeometry(1, m, Math.max(5, m / 2)),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      r,
      a,
    );
  }
  function turn(p, c, x, y, z, profile, depth = 1) {
    add(
      p,
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        n + 4,
      ),
      c,
      x,
      y,
      z,
      1,
      1,
      depth,
    );
  }
  function rod(p, c, a, b, r, end = r) {
    const start = new T.Vector3(...a),
      dir = new T.Vector3(...b).sub(start),
      mid = start.clone().addScaledVector(dir, 0.5);
    const g = new T.CylinderGeometry(end, r, dir.length(), 9);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        dir.normalize(),
      ),
    );
    add(p, g, c, ...mid.toArray());
  }
  function curve(p, c, points, r) {
    add(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((pt) => new T.Vector3(...pt))),
        points.length * 3,
        r,
        6,
        false,
      ),
      c,
      0,
      0,
      0,
    );
  }
  function hoop(p, c, x, y, z, r, w, flat = false) {
    add(
      p,
      new T.TorusGeometry(r, w, 7, n * 3),
      c,
      x,
      y,
      z,
      1,
      1,
      1,
      0,
      flat ? Math.PI / 2 : 0,
    );
  }
  function finish() {
    for (const [p, geos] of groups) {
      if (!geos.length) continue;
      p.add(new T.Mesh(mergeGeometries(geos), material));
      geos.forEach((g) => g.dispose());
    }
    groups.clear();
  }
  return { joint, oval, turn, rod, curve, hoop, add, finish };
}
export function dispose(root) {
  const materials = new Set();
  root.traverse((o) => {
    o.geometry?.dispose();
    o.skeleton?.dispose();
    if (o.material) materials.add(o.material);
  });
  const textures = new Set();
  for (const m of materials) {
    for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
    m.dispose();
  }
  for (const tex of textures) {
    tex.dispose();
    tex.image?.close?.();
  }
  root.removeFromParent();
}
