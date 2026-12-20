import { readFileSync, copyFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
export default {
  base: "./",
  optimizeDeps: { exclude: ["mind-ar"] },
  define: { __VERSION__: JSON.stringify(version) },
  plugins: [
    {
      name: "release-entry",
      buildStart() {
        for (const name of readdirSync("public", { recursive: true })) {
          if (
            name !== "targets.mind" &&
            name !== "winter-home.mind" &&
            /\.(mind|png|jpe?g|webp|heic)$/i.test(name) &&
            name !== "marker.png"
          )
            throw Error("Unexpected image or target in public/");
        }
      },
      transformIndexHtml(html) {
        return html.replaceAll("__RELEASE__", version);
      },
      writeBundle(options) {
        // A new document URL bypasses old Pages HTML even on previously used phones.
        copyFileSync(
          join(options.dir, "index.html"),
          join(options.dir, "v" + version + ".html"),
        );
      },
    },
  ],
};
