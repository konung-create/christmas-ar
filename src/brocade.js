import * as T from "three";
export function brocade(hem, maiden, segments) {
  const points = [
    [0, 0.089],
    [hem, 0.092],
    [hem, 0.135],
    [0.149, 0.456],
    [0.168, 0.576],
    [0.12, 0.66],
    [0, 0.664],
  ];
  const g = new T.LatheGeometry(
    points.map((v) => new T.Vector2(...v)),
    segments + 10,
  );
  g.scale(1, 1, 0.81);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setY(i, (g.attributes.position.getY(i) - 0.089) / 0.575);
  let map = null;
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 384;
    const p = c.getContext("2d");
    const base = maiden ? "#0c5487" : "#941027",
      light = maiden ? "#59d1e6" : "#ef4051",
      gold = maiden ? "#c8faff" : "#ffd284";
    const grad = p.createLinearGradient(0, 0, 0, 384);
    grad.addColorStop(0, base);
    grad.addColorStop(0.24, light);
    grad.addColorStop(0.42, base);
    grad.addColorStop(0.89, light);
    grad.addColorStop(1, base);
    p.fillStyle = grad;
    p.fillRect(0, 0, 768, 384);
    for (let i = 0; i < 768; i++) {
      p.fillStyle =
        "rgba(10,0,27," +
        (0.105 + 0.094 * Math.sin(i * 0.104) + 0.032 * Math.sin(i * 0.47)) +
        ")";
      p.fillRect(i, 0, 1, 384);
    }
    p.strokeStyle = gold;
    for (let x = 0; x < 768; x += 64) {
      for (let j = 0; j < 4; j++) {
        p.save();
        p.translate(x + 16 + (j % 2) * 32, 105 + j * 62);
        p.scale(0.69, 1);
        p.lineWidth = 2;
        p.globalAlpha = j === 3 ? 0.92 : 0.61;
        for (let i = 0; i < 6; i++) {
          p.rotate(Math.PI / 3);
          p.beginPath();
          p.moveTo(0, 0);
          p.lineTo(0, -19);
          p.moveTo(-6, -14);
          p.lineTo(0, -9);
          p.lineTo(6, -14);
          p.stroke();
        }
        p.restore();
      }
    }
    for (const y of [145, 157, 313, 327]) {
      p.fillStyle = gold;
      p.fillRect(0, y, 768, 3);
      p.strokeStyle = gold;
      p.lineWidth = 1.5;
      p.beginPath();
      for (let x = 0; x < 769; x++)
        p.lineTo(x, y + 3 + 4 * Math.sin((x * Math.PI) / 12));
      p.stroke();
    }
    map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
  }
  return new T.Mesh(
    g,
    new T.MeshPhongMaterial({ map, shininess: 9, specular: 0x382629 }),
  );
}
