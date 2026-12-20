// Original vector print, coordinates in a 900 × 900 square.
export function artwork() {
  let seed = 251226;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ink = "#102239",
    ice = "#87c9cf",
    snow = "#fff6df",
    red = "#d34026",
    gold = "#ffd164";
  let svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1800" viewBox="0 0 900 900">';
  function path(d, c) {
    svg += '<path d="' + d + '" fill="' + c + '"/>';
  }
  function box(x, y, w, h, c) {
    svg +=
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" fill="' +
      c +
      '"/>';
  }
  function star(x, y, r, c) {
    path(
      `M${x} ${y - r}l${r * 0.23} ${r * 0.77} ${r * 0.77} ${r * 0.23} -${r * 0.77} ${r * 0.23} -${r * 0.23} ${r * 0.77} -${r * 0.23} -${r * 0.77} -${r * 0.77} -${r * 0.23} ${r * 0.77} -${r * 0.23}Z`,
      c,
    );
  }
  function pine(x, y, h, c) {
    box(x - h * 0.025, y - h * 0.33, h * 0.05, h * 0.33, c);
    for (let i = 0; i < 6; i++) {
      const w = h * (0.09 + i * 0.033),
        top = y - h + h * i * 0.11;
      path(
        `M${x} ${top}l${w} ${h * 0.32} -${w} -${h * 0.06} -${w} ${h * 0.06}Z`,
        c,
      );
      path(
        `M${x} ${top + 3}l${-w} ${h * 0.32} ${w * 0.65} -${h * 0.12} ${w * 0.2} ${h * 0.04}Z`,
        snow,
      );
    }
  }
  box(0, 0, 900, 900, ink);
  for (let i = 0; i < 98; i++)
    star(
      10 + rnd() * 880,
      10 + rnd() * 396,
      3 + rnd() ** 3 * 23,
      i % 4 ? snow : gold,
    );
  svg += '<circle cx="663" cy="210" r="115" fill="' + gold + '"/>';
  path("M0 400L155 194 228 269 368 92 589 347 726 202 900 388V680H0Z", ice);
  path(
    "M0 400L155 194 202 247 156 229 111 314 102 290ZM228 269L368 92 589 347 420 218 443 268 358 172 312 251 320 210ZM589 347L726 202 900 388 744 269 755 311 715 250Z",
    snow,
  );
  path("M368 92L589 347 525 421 423 276 478 327 415 221 431 217Z", ink);
  for (let i = 0; i < 28; i++)
    pine(rnd() * 900, 520 + rnd() * 80, 100 + rnd() * 170, ink);
  path("M0 518Q258 444 590 559L900 485V900H0Z", snow);
  box(530, 314, 52, 118, red);
  box(518, 308, 75, 20, snow);
  path("M211 457L357 322H569L716 465V632H211Z", ink);
  path("M228 469L357 349 486 469V634H228Z", red);
  path("M167 486L352 302H583L756 478H492L353 344 200 497Z", snow);
  path("M353 344L492 478H751L737 495H479Z", ink);
  for (let [x, y] of [
    [255, 495],
    [406, 495],
    [548, 515],
    [639, 515],
    [327, 410],
  ]) {
    box(x - 6, y - 6, 64, 76, ink);
    for (let i = 0; i < 4; i++)
      box(x + (i % 2) * 28, y + Math.floor(i / 2) * 34, 23, 29, gold);
    box(x - 10, y + 65, 73, 9, snow);
  }
  box(316, 502, 73, 132, ink);
  box(330, 516, 46, 118, ice);
  box(360, 571, 10, 10, ink);
  path("M310 634H398L661 756H470Z", ice);
  pine(106, 713, 515, ink);
  pine(202, 680, 246, ink);
  pine(818, 715, 383, ink);
  pine(714, 736, 190, ink);
  for (let i = 0; i < 21; i++)
    star(
      68 + rnd() * 96,
      387 + rnd() * 185,
      rnd() * 12 + 5,
      i % 2 ? red : gold,
    );
  box(0, 754, 900, 146, ink);
  svg +=
    '<text x="452" y="846" font-family="Arial,sans-serif" text-anchor="middle" font-weight="bold" font-size="68" letter-spacing="7" fill="' +
    snow +
    '">CHRISTMAS AR</text>';
  star(77, 821, 33, gold);
  star(821, 821, 27, red);
  return svg + "</svg>";
}
