import { chromium } from "playwright-core";
import { createServer, preview } from "vite";
import { writeFile } from "node:fs/promises";
import { artwork } from "./art.js";
const compile = process.argv[2] === "compile";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
let server;
try {
  server = compile
    ? await createServer({ server: { host: "127.0.0.1" } })
    : await preview({ base: "/christmas-ar/", preview: { host: "127.0.0.1" } });
  if (compile) await server.listen();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on("pageerror", (e) => console.error(e));
  page.on("console", (m) => {
    if (["log", "error"].includes(m.type()))
      console.log(m.text().slice(0, 200));
  });
  const url = server.resolvedUrls.local[0];
  if (compile) {
    await page.goto(url + "scripts/compile.html");
    const { png, data } = await page.evaluate(async (svg) => {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1800;
      canvas.getContext("2d").drawImage(img, 0, 0);
      const png = canvas.toDataURL().split(",")[1];
      const small = document.createElement("canvas");
      small.width = small.height = 900;
      small.getContext("2d").drawImage(canvas, 0, 0, 900, 900);
      const compiler = new window.MINDAR.IMAGE.Compiler();
      await compiler.compileImageTargets([small], () => {});
      const data = Array.from(compiler.exportData());
      console.log("Target bytes: " + data.length);
      return { png, data };
    }, artwork());
    await writeFile("public/marker.png", Buffer.from(png, "base64"));
    await writeFile("public/targets.mind", Buffer.from(data));
  } else await (await import("./smoke.js")).run(page, url);
} finally {
  await browser.close();
  await server?.close();
}
