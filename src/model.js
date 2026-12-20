import * as T from "three";
import { angles } from "./time.js";

function face() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d");
  g.translate(512, 512);
  const paper = g.createRadialGradient(0, -100, 0, 0, 0, 514);
  paper.addColorStop(0, "#fffae9");
  paper.addColorStop(0.9, "#f6ead0");
  paper.addColorStop(1, "#c3a475");
  g.fillStyle = paper;
  g.fillRect(-512, -512, 1024, 1024);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.strokeStyle = "#b5955e";
  for (const r of [470, 301, 295]) {
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.lineWidth = 2;
    g.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    g.fillStyle = "#153735";
    g.save();
    g.rotate(a);
    if (i % 5) g.fillRect(-2, -456, 4, 19);
    else g.fillRect(-6, -459, 12, 42);
    g.restore();
    if (i % 5 === 0) {
      g.font = "88px Georgia,serif";
      g.fillText(i / 5 || 12, 360 * Math.sin(a), -360 * Math.cos(a) + 5);
    }
  }
  g.font = "bold 31px sans-serif";
  g.fillText("I U R L E S", 0, -154);
  g.font = "italic 32px Georgia,serif";
  g.fillText("Christmas", 0, 175);
  g.fillStyle = "#b12f22";
  g.font = "56px serif";
  g.fillText("✳", 0, 110);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map });
}

export function createModel() {
  const root = new T.Group();
  const brass = new T.MeshPhongMaterial({
    color: 0xe9b673,
    specular: 0xffe6aa,
    shininess: 24,
  });
  const green = new T.MeshPhongMaterial({ color: 0x104741 });
  const ruby = new T.MeshPhongMaterial({ color: 0xe13727 });
  function mesh(geo, mat, z, parent = root) {
    const part = new T.Mesh(geo, mat);
    part.position.z = z;
    parent.add(part);
    return part;
  }
  function disk(r, h, z, mat, n = 64) {
    mesh(new T.CylinderGeometry(r, r, h, n), mat, z).rotation.x = Math.PI / 2;
  }
  disk(0.43, 0.105, 0.055, green);
  disk(0.434, 0.018, 0.089, brass);
  disk(0.417, 0.024, 0.109, green);
  mesh(new T.TorusGeometry(0.397, 0.018, 10, 72), brass, 0.123);
  mesh(new T.CircleGeometry(0.384, 80), face(), 0.124);
  function hand(length, width, z, mat) {
    const shape = new T.Shape();
    shape.moveTo(-width, -0.048);
    shape.lineTo(-width, length * 0.77);
    shape.lineTo(0, length);
    shape.lineTo(width, length * 0.77);
    shape.lineTo(width, -0.048);
    shape.closePath();
    return mesh(
      new T.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false }),
      mat,
      z,
    );
  }
  const hands = [
    hand(0.207, 0.016, 0.133, green),
    hand(0.302, 0.01, 0.143, green),
    hand(0.346, 0.0038, 0.153, ruby),
  ];
  disk(0.026, 0.017, 0.163, brass, 24);
  disk(0.012, 0.008, 0.175, ruby, 18);
  const cube = mesh(
    new T.BoxGeometry(0.143, 0.143, 0.143),
    [ruby, green, brass, ruby, green, brass],
    0.19,
  );
  cube.add(
    new T.LineSegments(
      new T.EdgesGeometry(cube.geometry),
      new T.LineBasicMaterial({ color: 0xffedbd }),
    ),
  );
  cube.position.set(0.387, -0.357, 0.19);
  return {
    root,
    update(date, t, ar) {
      const values = angles(date);
      hands.forEach((hand, i) => (hand.rotation.z = values[i]));
      cube.visible = ar;
      cube.rotation.set(t * 0.67, t, 0.29);
    },
  };
}
