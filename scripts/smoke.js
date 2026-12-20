import assert from "node:assert/strict";
export async function run(page, url) {
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      if (window.deny) throw new DOMException("Denied", "NotAllowedError");
      const c = document.createElement("canvas");
      c.width = 480;
      c.height = 640;
      const g = c.getContext("2d");
      const img = new Image();
      img.src = "./marker.png";
      await img.decode();
      window.drawTarget = (show) => {
        g.fillStyle = "#eee";
        g.fillRect(0, 0, 480, 640);
        if (show === "tilt") {
          // Project a 42 degree floor tilt using one source strip per row.
          for (let j = 0; j < 320; j++) {
            const v = j / 320 - 0.5,
              zoom = 264 / (1 - v * 0.229);
            g.drawImage(
              img,
              0,
              (j * 1800) / 320,
              1800,
              1800 / 320,
              240 - zoom / 2,
              360 + v * zoom * 0.743,
              zoom,
              1.3,
            );
          }
        } else if (show) g.drawImage(img, 120, 200, 240, 240);
      };
      window.drawTarget(true);
      const stream = c.captureStream(24);
      setInterval(() => g.fillRect(0, 0, 1, 1), 100);
      window.track = stream.getVideoTracks()[0];
      return stream;
    };
  });
  assert.equal(new URL(url).pathname, "/christmas-ar/");
  const target = page.waitForResponse(new URL("targets.mind", url).href, {
    timeout: 90000,
  });
  await page.goto(url);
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
