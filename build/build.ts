import { readdir } from "fs/promises";
import path from "path";
import { $ } from "bun";

const target = Bun.argv[2];
if (!["firefox", "chrome"].includes(target)) {
  console.error("❌ Please specify a target: 'firefox' or 'chrome'");
  process.exit(1);
}

const rootDir = path.resolve(import.meta.dir, "..");
const popupSrc = path.join(rootDir, "src", "popup");
const assetsDir = path.join(rootDir, "src", "assets");

const distDir = path.join(rootDir, "dist", target);
const popupDist = path.join(distDir, "popup");

// Old builds wrote straight into dist/; clear those leftovers so nobody loads a stale manifest.
for (const legacy of ["background", "popup", "assets", "manifest.json"]) {
  await $`rm -rf ${path.join(rootDir, "dist", legacy)}`;
}

console.log(`Building Session Switcher Extension for ${target}...`);

// Clean previous build for this target only
await $`rm -rf ${distDir}`;

// Create directory structure
await $`mkdir -p ${path.join(distDir, "background")}`;
await $`mkdir -p ${popupDist}`;

// Compile TypeScript
console.log("Compiling TypeScript...");
await $`bun ${path.join(rootDir, "esbuild.config.js")} ${target}`;

// Copy correct manifest file
console.log("Copying manifest...");
const manifestSrc =
  target === "firefox"
    ? path.join(rootDir, "src/manifest.firefox.json")
    : path.join(rootDir, "src/manifest.chrome.json");

await $`cp ${manifestSrc} ${path.join(distDir, "manifest.json")}`;

// Copy popup/*.html and *.css
console.log("Copying popup files...");
const popupFiles = await readdir(popupSrc);
for (const file of popupFiles) {
  if (file.endsWith(".html") || file.endsWith(".css")) {
    await $`cp ${path.join(popupSrc, file)} ${popupDist}/`;
  }
}

// Copy icons/assets folder if exists
try {
  await $`cp -R ${assetsDir} ${distDir}/`;
} catch {
  console.log("⚠️ No icons directory found");
}

console.log(`✅ Build complete! Extension files are in ./dist/${target}/`);
console.log(`👉 To install: Load ./dist/${target}/ as unpacked extension in browser`);
