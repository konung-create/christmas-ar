import { Matrix4, Vector3 } from "three";

// Marker units. Include the swinging broom, jumping hare, clock and snow base.
// Use a fixed envelope so walking and arm movement cannot pump the zoom.
const corners = [];
for (const x of [-0.56, 0.59])
  for (const y of [-0.48, 0.54])
    for (const z of [-0.12, 0.3]) corners.push(new Vector3(x, y, z));

export function createFraming() {
  const pose = new Matrix4(),
    inv = new Matrix4(),
    transform = new Matrix4();
  const point = new Vector3(),
    shift = new Vector3(),
    eye = new Vector3();
  return function fit(world, camera, area, floor, requested) {
    // Read the latest MindAR matrix before Three's render pass.
    camera.updateMatrixWorld();
    world.parent.updateWorldMatrix(true, false);
    pose.multiplyMatrices(camera.matrixWorldInverse, world.parent.matrixWorld);
    inv.copy(pose).invert();
    eye.setFromMatrixPosition(inv);
    const pitch = Math.atan2(-eye.y, eye.z);
    // Looking straight down at the sheet should not leave only the tops of heads.
    world.rotation.x = floor
      ? Math.max(0.58, Math.min(Math.PI / 2 - 0.16, pitch + 0.72))
      : 0;
    const p = camera.projectionMatrix.elements;
    function place(s) {
      world.scale.setScalar(s);
      world.position.set(0, floor ? 0.065 : 0, (floor ? 0.48 : 0.16) * s);
      world.updateMatrix();
      transform.multiplyMatrices(pose, world.matrix);
      let left = -Infinity,
        right = Infinity,
        bottom = -Infinity,
        top = Infinity;
      for (const v of corners) {
        point.copy(v).applyMatrix4(transform);
        const depth = -point.z;
        if (depth <= camera.near) return false;
        left = Math.max(left, (area.left * depth) / p[0] - point.x);
        right = Math.min(right, (area.right * depth) / p[0] - point.x);
        bottom = Math.max(bottom, (area.bottom * depth) / p[5] - point.y);
        top = Math.min(top, (area.top * depth) / p[5] - point.y);
      }
      if (left > right || bottom > top) return false;
      // Smallest camera-plane translation that keeps both subjects inside the frame.
      shift.set(
        Math.max(left, Math.min(0, right)),
        Math.max(bottom, Math.min(0, top)),
        0,
      );
      shift.applyMatrix4(inv).sub(eye);
      world.position.add(shift);
      return true;
    }
    if (place(requested)) return requested;
    let low = 0,
      high = requested;
    for (let i = 0; i < 9; i++) {
      const mid = (high + low) * 0.5;
      if (place(mid)) low = mid;
      else high = mid;
    }
    place(low);
    return low;
  };
}
