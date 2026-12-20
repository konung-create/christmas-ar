import { chromium } from "playwright-core";
import { preview } from "vite";
import { syntheticCamera } from "./camera.js";
import assert from "node:assert/strict";
import { cast } from "../src/show.js";

import { observe } from "./observe.js";
const baseline = process.argv.includes("--baseline");
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
let server;
try {
  let url = process.env.SITE;
  if (!url) {
    server = await preview({
      base: "/christmas-ar/",
      preview: { host: "127.0.0.1", port: 4390 },
    });
    url = server.resolvedUrls.local[0];
  }
  const page = await browser.newPage({
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Redmi 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36",
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await syntheticCamera(page);
  await page.addInitScript(observe);
  await page.goto(url + "?classic");
  const click = (sel) => page.locator(sel).tap();
  const target = (state) =>
    page.waitForSelector('#stage[data-tracking="' + state + '"]', {
      timeout: 90000,
    });
  async function check(name, tag) {
    await page.waitForFunction(
      (n) => document.querySelector("#status").textContent === n,
      name,
      { timeout: 45000 },
    );
    await page.waitForTimeout(820);
    await page.evaluate(() => {
      window.result = null;
      window.probe = true;
    });
    await page.waitForFunction(() => window.result, null, { timeout: 12000 });
    const m = await page.evaluate(() => window.result);
    console.log(tag, name, JSON.stringify(m));
    if (process.env.PREVIEW_DIR)
      await page.screenshot({
        path: process.env.PREVIEW_DIR + "/" + tag + cast.indexOf(name) + ".png",
        scale: "css",
      });
    if (!baseline) {
      assert.equal(m.name, name);
      assert.ok(
        m.area > 650 && m.width > 23 && m.height > 41,
        "Insufficient visible pixels: " + JSON.stringify(m),
      );
    }
  }
  await click("#toggle");
  await target("found");
  if (baseline) {
    await check(cast[0], "before");
    await click("#settings");
    await page.locator("#scale").press("End");
    await click("#close");
    await page.evaluate(() => drawTarget("right"));
    await click("#magic");
    await click("#cast button:first-child");
    await page.waitForTimeout(2950);
    await check(cast[0], "beforeRight");
  } else {
    assert.equal(await page.innerText("#version"), "v0.5.0");
    for (const name of cast) await check(name, "auto");
    await page.waitForSelector('#stage[data-mode="random"]', {
      timeout: 45000,
    });
    const manual = async (i) => {
      await click("#magic");
      await click("#cast button:nth-child(" + (i + 1) + ")");
    };
    await click("#settings");
    for (const [preset, scale, orientation] of [
      ["theatre", "70", "wall"],
      ["tree", "105", "floor"],
      ["room", "165", "floor"],
    ]) {
      await page.selectOption("#preset", preset);
      assert.equal(await page.inputValue("#scale"), scale);
      assert.equal(await page.inputValue("#orientation"), orientation);
    }
    await page.selectOption("#orientation", "wall");
    await page.locator("#scale").press("End");
    await click("#close");
    await page.evaluate(() => drawTarget("right"));
    await manual(0);
    await page.waitForTimeout(2950);
    await check(cast[0], "afterRight");
    await page.evaluate(() => drawTarget(false));
    await target("search");
    await click("#settings");
    await page.selectOption("#orientation", "floor");
    await page.selectOption("#level", "0");
    await click("#close");
    await page.evaluate(() => drawTarget("tilt"));
    await target("found");
    for (const [i, name] of cast.entries()) {
      await manual(i);
      await check(name, "floorManual");
    }
    await click("#diag");
    await click("#force");
    await page.waitForSelector("#stage[data-mode=test]");
    await check(cast[5], "forced");
    const text = await page.innerText("output");
    assert.match(text, /Герой: Дед Мороз/);
    assert.match(text, /Ошибки: нет/);
    await page.evaluate(() =>
      window.dispatchEvent(
        new ErrorEvent("error", { message: "diagnostic probe" }),
      ),
    );
    await page.waitForFunction(() =>
      document.querySelector("output").textContent.includes("diagnostic probe"),
    );
    await click("#toggle");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server?.close();
}
