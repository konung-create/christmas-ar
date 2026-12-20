import { chromium } from "playwright-core";
import { preview } from "vite";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";
import { observe } from "./observe.js";
import { syntheticCamera } from "./camera.js";
const [dir, pack] = process.argv.slice(2);
const cine = process.env.CINEMA === "1";
const images = await Promise.all(
  ["star", "ded-moroz", "clock"].map(async (n) =>
    (await readFile(join(dir, n + "-target.png"))).toString("base64"),
  ),
);
const server = await preview({ preview: { host: "127.0.0.1", port: 4499 } });
const url = server.resolvedUrls.local[0];
const b = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", (route) => {
    const req = route.request();
    if (req.url().startsWith(url) && req.method() === "GET")
      return route.continue();
    errors.push("unexpected network request");
    return route.abort();
  });
  await syntheticCamera(p);
  if (!cine) await p.addInitScript(observe);
  if (cine)
    await p.addInitScript(() => {
      window.__THREE_DEVTOOLS__ = new EventTarget();
      window.__THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
        if (detail.isWebGLRenderer) window.cineRenderer = detail;
      });
    });
  let count = 0;
  p.on("request", (r) => {
    if (r.url().includes("winter-home.mind")) count++;
  });
  await p.goto(url + "v0.5.0.html" + (cine ? "" : "?classic"));
  await p.waitForFunction(() =>
    document.querySelector("#homeState").textContent.includes("Готовы"),
  );
  assert.equal(count, 1);
  await p.reload();
  await p.waitForFunction(() =>
    document.querySelector("#homeState").textContent.includes("Готовы"),
  );
  assert.equal(count, 1);
  console.log("Warm cache without another request");
  if (pack) {
    await p.click("#settings");
    await p.setInputFiles("#pack", "public/targets.mind");
    await p.waitForSelector("#localState:text('Нужен')");
    await p.setInputFiles("#pack", pack);
    await p.waitForSelector("#localState:text('Включены')", { timeout: 5000 });
    await p.uncheck("#builtin");
    await p.click("#close");
  }
  await p.click("#toggle");
  await p.waitForFunction(() => window.drawTarget);
  await p.evaluate(async (inputs) => {
    const imgs = await Promise.all(
      inputs.map(async (input) => {
        const img = new Image();
        img.src = "data:image/png;base64," + input;
        await img.decode();
        return img;
      }),
    );
    window.present = (i, w = 260) => {
      if (!i) return drawTarget(true);
      drawTarget(false);
      const canvas = track.canvas;
      const img = imgs[i - 1],
        h = (w * img.height) / img.width;
      canvas.getContext("2d").drawImage(img, 240 - w / 2, 320 - h / 2, w, h);
    };
  }, images);
  for (const i of [1, 2, 3, 0, 1]) {
    console.log("present", i);
    await p.evaluate((n) => present(n), i);
    await p.waitForSelector(
      '#stage[data-target="' + i + '"][data-tracking="found"]',
      { timeout: 35000 },
    );
    console.log("acquired", await p.innerText("#status"));
    if (cine) {
      await p.waitForFunction(
        (text) => document.querySelector("#status").textContent.includes(text),
        ["Дед Мороз", "Звезда", "Дед Мороз", "Часы"][i],
      );
      await p.waitForTimeout(i === 2 ? 3900 : 2300);
      if (process.env.PREVIEW_DIR)
        await p.screenshot({
          path: process.env.PREVIEW_DIR + "/cinema" + i + ".png",
          scale: "css",
        });
      const pixels = await p.evaluate(() => {
        const img = document.createElement("canvas");
        img.width = 180;
        img.height = 400;
        const g = img.getContext("2d");
        const renderer = window.cineRenderer;
        return new Promise((resolve) => {
          const draw = renderer.render;
          renderer.render = function (...args) {
            draw.apply(this, args);
            renderer.render = draw;
            g.drawImage(this.domElement, 0, 0, 180, 400);
            const d = g.getImageData(0, 0, 180, 400).data;
            let visible = 0;
            for (let j = 3; j < d.length; j += 4) if (d[j] > 42) visible++;
            resolve(visible);
          };
        });
      });
      console.log("visible pixels", pixels);
      assert.ok(pixels > 380);
      continue;
    }
    await p.waitForTimeout(900);
    await p.evaluate(() => {
      window.result = null;
      window.probe = true;
    });
    await p.waitForFunction(() => window.result);
    const m = await p.evaluate(() => window.result);
    console.log(m.name, m.area);
    assert.ok(m.area > 400);
    assert.equal(m.name, ["Заяц", "Белая сова", "Дед Мороз", "Снегурочка"][i]);
  }
  await p.evaluate(() => drawTarget(false));
  await p.waitForSelector('#stage[data-tracking="search"]');
  await p.evaluate(() => present(1));
  await p.waitForSelector('#stage[data-target="1"][data-tracking="found"]');
  await p.click("#toggle");
  assert.equal(await p.evaluate(() => track.readyState), "ended");
  await p.click("#settings");
  if (pack) await p.click("#forget");
  assert.ok(await p.isHidden("#forget"));
  assert.deepEqual(errors, []);
  console.log("Automatic and local scenes passed");
} finally {
  await b.close();
  await server.close();
}
