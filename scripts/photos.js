// Run from the project root. Private inputs/outputs must be outside the repository.
import { readFile, writeFile, realpath } from "node:fs/promises";
import { resolve, relative, join, isAbsolute, sep } from "node:path";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const [input, output] = process.argv.slice(2);
if (!input || !output)
  throw Error("Provide source and destination directories");
const destination = await realpath(output);
const path = relative(await realpath("."), destination);
if (!isAbsolute(path) && !path.startsWith(".." + sep) && path !== "..")
  throw Error("Choose a private destination outside the repository");
const images = await Promise.all(
  ["star", "ded-moroz", "clock"].map(async (name) =>
    (await readFile(resolve(input, name + "-target.png"))).toString("base64"),
  ),
);
const server = await createServer({ server: { host: "127.0.0.1" } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  await server.listen();
  const page = await browser.newPage();
  const url = server.resolvedUrls.local[0];
  await page.route("**/*", (route) =>
    route.request().url().startsWith(url) ? route.continue() : route.abort(),
  );
  await page.goto(url + "scripts/compile.html");
  const { bytes, stats } = await page.evaluate(async (list) => {
    const sources = await Promise.all(
      list.map(async (src) => {
        const img = new Image();
        img.src = "data:image/png;base64," + src;
        await img.decode();
        return img;
      }),
    );
    const compiler = new window.MINDAR.IMAGE.Compiler();
    const data = await compiler.compileImageTargets(sources, () => {});
    return {
      stats: data.map((d) => d.trackingData.map((l) => l.points.length)),
      bytes: Array.from(compiler.exportData()),
    };
  }, images);
  console.log("Tracking points:", stats, "bytes:", bytes.length);
  await writeFile(join(destination, "winter-home.mind"), Buffer.from(bytes), {
    flag: "wx",
  });
} finally {
  await browser.close();
  await server.close();
}
