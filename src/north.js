import * as T from "three";
// Original enamel miniature. Shared drawing language for the clock and the
// distant sky beyond the real, three-dimensional portal trees.
export function north(g, portal = false) {
  let seed = 812;
  function rng() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647;
  }
  function polygon(color, points) {
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fill();
  }
  const sky = g.createLinearGradient(0, -280, 0, 265);
  for (const [a, c] of [
    [0, "#060d29"],
    [0.4, "#14567a"],
    [0.62, "#d78479"],
    [1, "#183356"],
  ])
    sky.addColorStop(a, c);
  g.fillStyle = sky;
  g.fillRect(-288, -288, 576, 576);
  g.globalCompositeOperation = "screen";
  for (let i = -282; i <= 282; i += 2) {
    const y = -82 + 37 * Math.sin(i * 0.014) + 21 * Math.cos(i * 0.022);
    const f = g.createLinearGradient(0, y - 180, 0, y + 19);
    f.addColorStop(0, "#8e51ff00");
    f.addColorStop(0.83, "#21fbaf");
    f.addColorStop(1, "#37ced200");
    g.fillStyle = f;
    g.globalAlpha = 0.22 + rng() * 0.22;
    g.fillRect(i, y - 180, 2.1, 199);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  for (let i = 0; i < 195; i++) {
    const x = rng() * 560 - 280,
      y = rng() * 340 - 280,
      r = 0.6 + 1.6 * rng();
    g.fillStyle = "#ffedcd";
    g.fillRect(x, y, r, r);
    if (i % 11 === 0)
      polygon("#fff2c7", [
        [x, y - 9],
        [x + 1, y - 1],
        [x + 6, y],
        [x + 1, y + 1],
        [x, y + 9],
        [x - 1, y + 1],
        [x - 6, y],
        [x - 1, y - 1],
      ]);
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 76 - 310,
      y = rng() * 86 - 49;
    polygon("#304671", [
      [x - 124, 118],
      [x, y],
      [x + 130, 125],
    ]);
    polygon("#c1dcfa", [
      [x - 89, y + 84],
      [x, y],
      [x + 61, y + 55],
      [x + 17, y + 27],
      [x + 32, y + 54],
      [x - 6, y + 22],
    ]);
  }
  for (let layer = 0; layer < 3; layer++) {
    const c = ["#23416a", "#112949", "#07192e"][layer];
    for (let x = -285; x < 285; x += 6 + layer * 3) {
      const y = 114 + layer * 51 + 41 * Math.cos(x * 0.015),
        h = (0.45 + rng() * 0.7) * (61 + layer * 24);
      g.fillStyle = c;
      g.fillRect(x - 9, y, 18, 240);
      for (let j = 0; j < 5; j++) {
        const w = h * (0.067 + j * 0.025),
          top = y - h + 0.175 * h * j;
        polygon(c, [
          [x, top],
          [x + w, top + h * 0.38],
          [x - w, top + h * 0.38],
        ]);
        polygon("#76abcb", [
          [x, top],
          [x - w, top + h * 0.38],
          [x - w * 0.25, top + h * 0.22],
        ]);
      }
    }
  }
  if (!portal) {
    for (const [x, y, w] of [
      [-98, 155, 33],
      [78, 143, 39],
      [35, 176, 34],
      [-28, 172, 49],
    ]) {
      g.fillStyle = "#602638";
      g.fillRect(x - w, y, w * 2, w);
      polygon("#a5d6ec", [
        [x - w - 8, y],
        [x, y - w],
        [x + w + 8, y],
      ]);
      polygon("#ffe8ce", [
        [x - w - 8, y],
        [x, y - w],
        [x - 7, y - 14],
      ]);
      g.shadowBlur = 12;
      g.shadowColor = "#ff8728";
      g.fillStyle = "#ffcd75";
      for (let j = -1; j < 2; j++)
        g.fillRect(x + j * w * 0.53 - 5, y + 7, 10, 14);
      g.shadowBlur = 0;
    }
    g.strokeStyle = "#e7ba6e";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(-20, 223);
    g.bezierCurveTo(95, 236, -123, 251, 44, 292);
    g.stroke();
  }
}

export function portalDetail(gate) {
  const c = document.createElement("canvas");
  c.width = c.height = 768;
  const g = c.getContext("2d");
  g.translate(384, 384);
  g.scale(384 / 280, 384 / 280);
  north(g, true);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const sky = new T.Mesh(
    new T.CircleGeometry(0.326, 64),
    new T.MeshBasicMaterial({ map: tex }),
  );
  sky.position.z = -0.039;
  gate.add(sky);
  const paths = new T.Group();
  gate.add(paths);
  for (let j = 0; j < 3; j++) {
    const curve = new T.CatmullRomCurve3(
      Array.from({ length: 96 }, (_, i) => {
        const a = (i / 96) * 2 * Math.PI,
          b = a * 7 + 2.094 * j,
          r = 0.351 + 0.014 * Math.sin(b);
        return new T.Vector3(
          r * Math.cos(a),
          r * Math.sin(a),
          0.045 + 0.018 * Math.cos(b),
        );
      }),
      true,
    );
    paths.add(
      new T.Mesh(
        new T.TubeGeometry(curve, 128, 0.0027, 5, true),
        new T.MeshBasicMaterial({ color: [0xb8fffc, 0x68adff, 0xffcb70][j] }),
      ),
    );
  }
  return (t) => {
    paths.rotation.z = 0.16 * t;
    sky.position.x = 0.006 * Math.sin(t * 0.62);
  };
}
