import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { studio, dispose } from "./sculpt.js";

const files = { 0: "arctic-hare", 1: "snowman", 6: "snowy-owl" };
const sin = Math.sin;
// Bind the original static meshes in their own coordinate system. Smooth
// transitions around the neck and shoulders avoid seams during head turns.
export function rig(mesh, id) {
  const g = mesh.geometry;
  g.computeBoundingBox();
  const { min, max } = g.boundingBox,
    h = max.y - min.y;
  const y = (f) => min.y + h * f;
  const root = new T.Group(),
    body = new T.Bone(),
    chest = new T.Bone(),
    neck = new T.Bone();
  const pivot = id === 0 ? 0.44 : id === 6 ? 0.615 : 0.68;
  chest.position.y = y(0.28);
  neck.position.set(
    0,
    h * (pivot - 0.28),
    id === 0 ? 0.25 : id === 6 ? 0.13 : 0,
  );
  body.add(chest);
  chest.add(neck);
  const bones = [body, chest, neck];
  if (id === 0)
    for (const d of [-1, 1]) {
      const ear = new T.Bone();
      ear.position.set(0.058 * h * d, h * 0.231, 0);
      neck.add(ear);
      bones.push(ear);
    }
  const pos = g.attributes.position;
  const indices = new Uint16Array(pos.count * 4),
    weights = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getY(i) - min.y) / h,
      k = i * 4;
    const head = T.MathUtils.smoothstep(u, pivot - 0.09, pivot + 0.105);
    const spine = T.MathUtils.smoothstep(u, 0.13, 0.43);
    const ears = id === 0 ? T.MathUtils.smoothstep(u, 0.69, 0.8) : 0;
    indices.set([0, 1, 2, id === 0 ? (pos.getX(i) < 0 ? 3 : 4) : 0], k);
    weights.set(
      [(1 - head) * (1 - spine), (1 - head) * spine, head * (1 - ears), ears],
      k,
    );
  }
  g.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
  g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  const skin = new T.SkinnedMesh(g, mesh.material);
  skin.add(body);
  skin.bind(new T.Skeleton(bones));
  skin.scale.setScalar(1 / h);
  skin.position.y = -min.y / h;
  skin.frustumCulled = false;
  root.add(skin);

  const arms = [];
  if (id === 1) {
    const { joint, rod, oval, finish } = studio(10);
    for (const s of [-1, 1]) {
      const arm = joint(root, s * 0.132, 0.48, 0);
      arms.push(arm);
      rod(arm, 0x6a3929, [0, 0, 0], [0.128 * s, 0.013, 0], 0.021, 0.014);
      rod(
        arm,
        0x53271b,
        [0.128 * s, 0.013, 0],
        [0.199 * s, 0.134, 0.025],
        0.016,
        0.008,
      );
      for (const i of [-1, 1])
        rod(
          arm,
          0x57311d,
          [0.172 * s, 0.076, 0.02],
          [s * (0.196 + i * 0.046), 0.131, 0.028],
          0.01,
          0.005,
        );
    }
    const buttons = joint(root);
    for (const [y, z] of [
      [0.23, 0.23],
      [0.41, 0.173],
      [0.49, 0.182],
    ])
      oval(buttons, 0x2a2331, 0, y, z, 0.022);
    finish();
  }
  return {
    root,
    pose(t) {
      const glance = Math.tanh(2.5 * sin(t * 1.14 + 0.7));
      chest.rotation.x = 0.021 * sin(t * 2.35);
      neck.rotation.z = 0.058 * sin(t * 2.2);
      neck.rotation.y = (id === 6 ? 0.53 : id === 1 ? 0.26 : 0.18) * glance;
      if (id === 0) {
        const hop = Math.max(0, sin(3.2 * t));
        skin.position.y = -min.y / h + 0.172 * hop;
        chest.rotation.x += 0.094 * sin(t * 3.2);
        bones[3].rotation.z =
          0.145 + 0.18 * Math.pow(Math.max(0, sin(t * 4.6)), 4);
        bones[4].rotation.z = -0.106 + 0.11 * sin(t * 3 + 0.4);
      } else if (id === 1) {
        arms[0].rotation.z = 0.22 * sin(1.7 * t) - 0.18;
        arms[1].rotation.z = 0.33 * sin(4 * t) + 0.18;
        chest.rotation.z = 0.054 * sin(t * 2.34);
        neck.rotation.x = 0.13 * Math.max(0, sin(t * 3));
      } else {
        neck.rotation.z = 0.16 * sin(t * 1.74);
        neck.rotation.x = 0.126 * sin(t * 2.92);
        chest.rotation.y = 0.085 * sin(t * 1.7);
      }
    },
  };
}
export async function loadActor(id, signal, level) {
  const response = await fetch("./models/" + files[id] + ".glb", { signal });
  if (!response.ok) throw Error("GLB " + response.status);
  const data = await response.arrayBuffer();
  signal.throwIfAborted();
  const { scene } = await new GLTFLoader().parseAsync(data, "");
  if (signal.aborted) {
    dispose(scene);
    signal.throwIfAborted();
  }
  const mesh = scene.getObjectByProperty("isMesh", true);
  if (!mesh) {
    dispose(scene);
    throw Error("Missing GLB mesh");
  }

  // The standard profile keeps albedo and normal detail without the extra PBR sampler.
  const material = mesh.material;
  const used = new Set(Object.values(material).filter((v) => v?.isTexture));
  if (level === 1) {
    material.metalnessMap = null;
    material.roughnessMap = null;
    material.roughness = 0.74;
    material.metalness = 0;
  }
  const limit = level === 1 ? 768 : 1024;
  for (const texture of used) {
    if (!Object.values(material).includes(texture)) {
      texture.dispose();
      texture.image?.close?.();
      continue;
    }
    const image = texture.image;
    if (image.width > limit && typeof createImageBitmap === "function") {
      try {
        const reduced = await createImageBitmap(image, {
          resizeWidth: limit,
          resizeHeight: Math.round((limit * image.height) / image.width),
          resizeQuality: "high",
        });
        texture.image = reduced;
        image.close?.();
        texture.needsUpdate = true;
      } catch {
        /* Keep the original on older browser implementations. */
      }
    }
  }
  if (signal.aborted) {
    dispose(scene);
    signal.throwIfAborted();
  }
  return rig(mesh, id);
}
