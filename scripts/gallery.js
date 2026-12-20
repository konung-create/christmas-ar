import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  base: "/christmas-ar/",
  preview: { host: "127.0.0.1", port: 4251 },
});
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
});
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 200));
});
const shot = async (name, clip) => {
  if (process.env.PREVIEW_DIR)
    await page.screenshot({
      path: process.env.PREVIEW_DIR + "/" + name + ".png",
      clip,
    });
};
try {
  const glbs = [];
  page.on("response", (response) => {
    if (response.url().endsWith(".glb") && response.ok())
      glbs.push(response.url());
  });
  await page.goto(server.resolvedUrls.local[0] + "?classic");
  assert.equal(glbs.length, 0);
  await page.waitForSelector('#stage[data-mode="clock"]');
  await shot("dial");
  await page.click("#diag");
  const buttons = page.locator("#cast button,#effects button");
  for (let i = 0; i < 11; i++) {
    await page.click("#magic");
    const btn = buttons.nth(i),
      name = await btn.innerText();
    await btn.click();
    await page.waitForFunction(
      (text) => document.querySelector("#status").textContent === text,
      name,
    );
    if ([0, 1, 6].includes(i))
      await page.waitForFunction(() =>
        document.querySelector("output").textContent.includes(" GLB"),
      );
    await page.waitForTimeout(1400);
    await shot("model" + i, { x: 0, y: 180, width: 390, height: 420 });
    console.log(name, await page.locator("output").innerText());
  }
  await page.click("#diag");
  assert.equal(new Set(glbs).size, 3);
  await page.click("#party");
  await page.waitForSelector('#stage[data-mode="party"]');
  await page.waitForFunction(() =>
    document.querySelector("#music").textContent.includes("Остановить"),
  );
  await page.click("#magic");
  await page.click("#quiet");
  await page.waitForSelector('#stage[data-mode="clock"]');
  await page.click("#settings");
  await page.selectOption("#orientation", "floor");
  await page.selectOption("#level", "0");
  await page.locator("#scale").press("Home");
  await page.reload();
  assert.equal(await page.inputValue("#scale"), "50");
  assert.equal(await page.inputValue("#orientation"), "floor");
  assert.equal(await page.inputValue("#level"), "0");

  await page.click("#settings");
  await page.selectOption("#level", "2");
  await page.click("#music");
  await page.waitForFunction(() =>
    document.querySelector("#music").textContent.includes("Остановить"),
  );
  await page.click("#music");
  await page.click("#close");
  await page.click("#magic");
  await page.click("#intro");
  await page.waitForSelector('#stage[data-mode="intro"]');
  await page.setViewportSize({ width: 844, height: 390 });
  await shot("landscape");
  assert.deepEqual(errors, []);
  console.log("Story UI passed");
} finally {
  await browser.close();
  await server.close();
}
