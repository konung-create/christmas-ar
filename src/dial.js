import { north } from "./north.js";
import * as T from "three";
import { angles } from "./time.js";
import { studio } from "./sculpt.js";
const { sin, cos, PI } = Math;
function painting(wood) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const g = canvas.getContext("2d");
  g.translate(512, 512);
  let seed = 9034;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (wood) {
    g.fillStyle = "#622e1e";
    g.fillRect(-512, -512, 1024, 1024);
    for (let i = -650; i < 650; i++) {
      g.beginPath();
      g.strokeStyle =
        i % 8 === 0 ? "#28141a" : "rgba(224,132,52," + random() * 0.55 + ")";
      for (let j = -512; j <= 512; j += 8)
        g.lineTo(
          j,
          i +
            11 * sin(i * 0.08 + j * 0.01) +
            19 * cos(j * 0.012 + i * 0.004) +
            13 * sin(i * 0.044) * cos(j * 0.021),
        );
      g.stroke();
    }
  } else {
    const sky = g.createRadialGradient(0, -95, 0, 0, 0, 514);
    sky.addColorStop(0, "#1c5d6b");
    sky.addColorStop(0.64, "#083043");
    sky.addColorStop(0.91, "#101d35");
    sky.addColorStop(1, "#030e22");
    g.fillStyle = sky;
    g.fillRect(-512, -512, 1024, 1024);
    function star(x, y, r) {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4,
          d = i % 2 ? r * 0.23 : r;
        g.lineTo(x + d * sin(a), y + d * cos(a));
      }
      g.fill();
    }
    g.fillStyle = "#c2fbff";
    for (let i = 0; i < 181; i++) {
      const a = random() * PI * 2,
        r = 279 * Math.sqrt(random());
      star(r * sin(a), r * cos(a), random() ** 4 * 9 + 1.6);
    }
    for (const r of [481, 447, 292, 282]) {
      g.strokeStyle = "#e4bf79";
      g.lineWidth = r === 292 ? 3 : 1.55;
      g.beginPath();
      g.arc(0, 0, r, 0, PI * 2);
      g.stroke();
    }
    g.save();
    g.beginPath();
    g.arc(0, 0, 280, 0, PI * 2);
    g.clip();
    north(g);
    g.restore();
    g.fillStyle = "#ffe2a1";
    g.beginPath();
    g.arc(0, -159, 57, 0.7, 5.4);
    g.arc(25, -176, 51, 4.95, 1.22, true);
    g.fill();
    star(28, -158, 18);
    star(62, -182, 8);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 24px Georgia, serif";
    g.fillText("I U R L E S", 0, 97);
    for (let i = 0; i < 60; i++) {
      const a = (i * PI) / 30;
      g.save();
      g.rotate(a);
      g.fillStyle = i % 5 ? "#b8e4e6" : "#ffce78";
      if (i % 5) g.fillRect(-2, -473, 4, 17);
      else {
        star(0, -462, 22);
        for (const s of [-1, 1]) {
          g.save();
          g.rotate((s * PI) / 12);
          g.strokeStyle = "#a1dee9";
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(0, -435);
          g.lineTo(0, -308);
          for (let j = 0; j < 6; j++) {
            const y = -325 - j * 16;
            g.moveTo(0, y);
            g.lineTo(s * (10 + j), y - 17);
            g.moveTo(0, y - 3);
            g.lineTo(-s * (10 + j), y - 20);
          }
          g.stroke();
          g.restore();
        }
      }
      g.restore();
      if (i % 5 === 0) {
        g.fillStyle = "#fff0c8";
        g.font = "bold 94px Georgia,serif";
        g.fillText(i / 5 || 12, 370 * sin(a), -370 * cos(a) + 6);
      }
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function dial() {
  const root = new T.Group();
  const { joint, hoop, oval, finish, add } = studio(18),
    trim = joint(root);
  const gold = 0xffbf5c,
    amber = 0xa6541a;
  function mesh(geo, mat, z) {
    const m = new T.Mesh(geo, mat);
    root.add(m);
    m.position.z = z;
    return m;
  }
  mesh(
    new T.CylinderGeometry(0.459, 0.475, 0.124, 80),
    new T.MeshPhongMaterial({ map: painting(true), shininess: 12 }),
    0,
  ).rotation.x = PI / 2;
  mesh(
    new T.CircleGeometry(0.393, 96),
    new T.MeshBasicMaterial({ map: painting(false) }),
    0.065,
  );
  for (const [r, w, z, c] of [
    [0.468, 0.012, -0.041, amber],
    [0.453, 0.009, 0.057, gold],
    [0.403, 0.022, 0.063, amber],
    [0.405, 0.012, 0.08, gold],
    [0.389, 0.004, 0.079, 0xffeca0],
  ])
    hoop(trim, c, 0, 0, z, r, w);
  for (let i = 0; i < 60; i++) {
    const a = (i * PI) / 30,
      x = 0.434 * sin(a),
      y = 0.434 * cos(a);
    if (i % 5 === 0) {
      oval(trim, gold, x, y, 0.069, 0.021, 0.027, 0.014, -a);
      add(
        trim,
        new T.OctahedronGeometry(0.016),
        i % 15 ? 0x45d9ca : 0xce243c,
        x,
        y,
        0.082,
        1,
        1.3,
        1,
        -a,
      );
    } else oval(trim, gold, x, y, 0.065, 0.012, 0.004, 0.005, -a + 0.47);
  }
  // Snow-crystal crown and paired openwork leaves.
  const crown = joint(root, 0, 0.47, 0.026);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    add(
      crown,
      new T.OctahedronGeometry(0.025),
      i % 2 ? 0x4abfcc : 0xffe6a8,
      0.044 * sin(a),
      0.044 * cos(a),
      0,
      0.41,
      1.33,
      0.53,
      -a,
    );
  }
  oval(crown, gold, 0, 0, 0.005, 0.028, 0.028, 0.016);
  add(crown, new T.OctahedronGeometry(0.022), 0x38f9e6, 0, 0, 0.02);
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const a = s * (0.11 + i * 0.046),
        x = 0.472 * sin(a),
        y = 0.472 * cos(a);
      oval(
        trim,
        i % 2 ? 0xe8a531 : 0xffdf8d,
        x,
        y,
        0.021,
        0.027,
        0.009,
        0.009,
        -a + s * 0.57,
      );
      oval(trim, 0x217780, x, y, 0.028, 0.018, 0.005, 0.005, -a + s * 0.57);
    }
  finish();
  function hand(h, w, z, color) {
    const shape = new T.Shape();
    shape.moveTo(0, h);
    for (const s of [1, -1]) {
      const edge = [
        [w, h * 0.78],
        [w * 0.32, h * 0.65],
        [w * 0.44, 0.04],
        [w * 0.33, -0.042],
        [w * 0.7, -0.064],
        [0, -0.091],
      ];
      for (const [x, y] of s === 1 ? edge : edge.reverse())
        shape.lineTo(s * x, y);
    }
    shape.closePath();
    return mesh(
      new T.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false }),
      new T.MeshBasicMaterial({ color }),
      z,
    );
  }
  const hands = [
    hand(0.211, 0.018, 0.09, 0xffc258),
    hand(0.304, 0.012, 0.102, 0xfff6d2),
    hand(0.354, 0.004, 0.114, 0xff5943),
  ];
  mesh(
    new T.SphereGeometry(0.023, 16, 10),
    new T.MeshPhongMaterial({ color: gold }),
    0.128,
  );
  return {
    root,
    update(date) {
      angles(date).forEach((a, i) => (hands[i].rotation.z = a));
    },
  };
}
