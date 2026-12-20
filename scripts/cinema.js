import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import { syntheticCamera } from "./camera.js";
const server = await preview({ preview: { host: "127.0.0.1", port: 4610 } });
const base = process.env.SITE || server.resolvedUrls.local[0];
const b = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text().slice(0, 350));
  });
  await syntheticCamera(page);
  await page.addInitScript(() => {
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener("observe", ({ detail: r }) => {
      if (!r.isWebGLRenderer) return;
      const render = r.render.bind(r);
      r.render = (scene, cam) => {
        render(scene, cam);
        const actor = scene.getObjectByName("Видео");
        if (actor) window.movie = actor.material.uniforms.picture.value.image;
        if (!window.read) return;
        const gl = r.getContext(),
          pixel = new Uint8Array(4);
        const get = (u) => {
          gl.readPixels(
            Math.floor(gl.drawingBufferWidth * u),
            Math.floor(gl.drawingBufferHeight * 0.5),
            1,
            1,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            pixel,
          );
          return Array.from(pixel);
        };
        window.sample = [get(0.5), get(0.67)];
        window.read = false;
      };
    });
  });
  const res = await page.goto(base + "v0.5.0.html");
  assert.equal(res.status(), 200);
  const shot = async (n) => {
    if (process.env.PREVIEW_DIR)
      await page.screenshot({
        path: process.env.PREVIEW_DIR + "/" + n + ".png",
      });
  };
  await page.waitForSelector("#stage[data-mode=cinematic]");
  await page.waitForTimeout(4200);
  await shot("cinematic");
  assert.ok(await page.isHidden("#magic"));
  await page.click("#voice");
  await page.waitForSelector("#caption");
  await page.click("#repeat");
  await page.click("#settings");
  await shot("csettings");
  const { tmpdir } = await import("node:os");
  const ref = await b.newPage({
    viewport: { width: 240, height: 360 },
    recordVideo: { dir: tmpdir(), size: { width: 240, height: 360 } },
  });
  await ref.setContent(
    "<style>body{background:#00ff00}div{position:absolute;background:red;left:70px;top:24px;width:80px;height:304px;animation:move .5s infinite alternate}@keyframes move{to{transform:translateX(15px)}}</style><div></div>",
  );
  await ref.waitForTimeout(1400);
  const file = ref.video();
  await ref.close();
  try {
    await page.setInputFiles("#clip", await file.path());
  } finally {
    await page.waitForFunction(() => window.movie?.currentTime > 0);
    await file.delete();
  }
  await page.click("#close");
  await page.waitForTimeout(2000);
  async function sample() {
    await page.evaluate(() => (window.read = true));
    await page.waitForFunction(() => !window.read);
    return page.evaluate(() => window.sample);
  }
  const [red, green] = await sample();
  console.log("keyed", red, green);
  assert.ok(red[0] > red[1] + 70);
  assert.ok(green[1] < green[0] + 90);
  await page.click("#settings");
  await page.selectOption("#keying", "alpha");
  await page.click("#close");
  const raw = (await sample())[1];
  console.log("unkeyed", raw);
  assert.ok(raw[1] > raw[0] + 90);
  await page.click("#settings");
  await page.selectOption("#keying", "green");
  await page.click("#close");
  await page.click("#toggle");
  await page.waitForSelector('#stage[data-tracking="found"]', {
    timeout: 90000,
  });
  await page.waitForTimeout(2300);
  await page.waitForFunction(() => !movie.paused);
  await shot("keyar");
  await page.evaluate(() => drawTarget(false));
  await page.waitForSelector('#stage[data-tracking="search"]');
  assert.ok(await page.evaluate(() => movie.paused));
  await page.click("#toggle");
  await page.click("#classic");
  await page.waitForSelector("#stage[data-mode=clock]");
  assert.ok(await page.isVisible("#magic"));
  assert.deepEqual(errors, []);
  console.log("Cinema, local WebM, chroma, AR, pause and classic passed");
} finally {
  await b.close();
  await server.close();
}
