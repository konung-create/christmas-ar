import assert from "node:assert/strict";
export async function run(page, url) {
  const errors = [];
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
        if (show) g.drawImage(img, 120, 200, 240, 240);
      };
      window.drawTarget(true);
      const stream = c.captureStream(24);
      setInterval(() => g.fillRect(0, 0, 1, 1), 100);
      window.track = stream.getVideoTracks()[0];
      return stream;
    };
  });
  assert.equal(new URL(url).pathname, "/christmas-ar/");
  const target = page.waitForResponse(new URL("targets.mind", url).href, {timeout: 90000});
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
  await page.evaluate(() => drawTarget(false));
  await state("search");
  console.log("lost");
  await page.evaluate(() => drawTarget(true));
  await state("found");
  console.log("reacquired");
  await toggle();
  await state("off");
  assert.equal(await page.evaluate(() => track.readyState), "ended");
  await page.evaluate(() => (window.deny = true));
  await toggle();
  await page.waitForSelector("text=Нет разрешения на камеру");
  assert.deepEqual(errors, []);
  console.log("Smoke passed");
}
