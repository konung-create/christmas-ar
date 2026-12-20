import { syntheticCamera } from "./camera.js";
import assert from "node:assert/strict";
export async function run(page, url) {
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await syntheticCamera(page);
  assert.equal(new URL(url).pathname, "/christmas-ar/");
  const target = page.waitForResponse(new URL("targets.mind", url).href, {
    timeout: 90000,
  });
  await page.goto(url + "?classic");
  const state = (value) =>
    page.waitForSelector('#stage[data-tracking="' + value + '"]', {
      timeout: 90000,
    });
  const toggle = () => page.click("#toggle");
  await state("off");
  assert.equal(await page.evaluate(() => !!window.track), false);
  if (process.env.PREVIEW_DIR)
    await page.screenshot({ path: process.env.PREVIEW_DIR + "/clock.png" });
  await page.click("#diag");
  await page.waitForFunction(() =>
    document.querySelector("output").textContent.includes("FPS"),
  );
  await page.click("#diag");
  assert.equal(await page.isHidden("output"), true);
  await toggle();
  await state("found");
  assert.equal((await target).status(), 200);
  console.log("found", (await target).url());
  if (process.env.PREVIEW_DIR)
    await page.screenshot({ path: process.env.PREVIEW_DIR + "/ar.png" });
  await page.click("#party");
  await page.waitForSelector("#stage[data-mode=party]");
  await page.evaluate(() => drawTarget(false));
  await state("search");
  console.log("lost");
  await page.click("#settings");
  await page.selectOption("#orientation", "floor");
  await page.selectOption("#level", "0");
  await page.locator("#scale").press("ArrowLeft");
  await page.click("#close");
  await page.evaluate(() => drawTarget("tilt"));
  await state("found");
  console.log("reacquired tilted marker");
  assert.equal(await page.getAttribute("#stage", "data-mode"), "party");
  await page.click("#magic");
  await page.getByText("Дед Мороз", { exact: true }).click();
  await page.waitForSelector("#stage[data-mode=manual]");
  await page.waitForTimeout(1400);
  if (process.env.PREVIEW_DIR)
    await page.screenshot({ path: process.env.PREVIEW_DIR + "/floor.png" });
  await toggle();
  await state("off");
  assert.equal(await page.evaluate(() => track.readyState), "ended");
  await toggle();
  await state("found");
  await page.waitForSelector("#stage[data-mode=intro]");
  await toggle();
  await state("off");
  assert.equal(await page.evaluate(() => track.readyState), "ended");
  await page.evaluate(() => (window.deny = true));
  await toggle();
  await page.waitForSelector("text=Нет разрешения на камеру");
  assert.deepEqual(errors, []);
  console.log("Smoke passed");
}
