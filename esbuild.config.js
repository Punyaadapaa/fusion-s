import { build } from "esbuild";

// Separate folders so building Firefox cannot overwrite the Chrome manifest in dist/.
const target = process.argv[2] === "firefox" ? "firefox" : "chrome";
const outdir = `dist/${target}`;

await build({
  entryPoints: ["src/background/index.ts"],
  bundle: true,
  outfile: `${outdir}/background/index.js`,
  platform: "browser",
  target: "firefox109",
  format: "iife",
  globalName: "SessionSwitcher",
  minify: false,
  sourcemap: false,
});

await build({
  entryPoints: ["src/popup/index.ts"],
  bundle: true,
  outfile: `${outdir}/popup/index.js`,
  platform: "browser",
  target: "firefox109",
  format: "iife",
  minify: false,
  sourcemap: false,
});
