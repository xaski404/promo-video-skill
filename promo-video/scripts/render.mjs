// Render stills for QA or the full video. Run from the Remotion project root.
//   node render.mjs stills 60 400 900     -> stills/f60.jpg ... (half resolution)
//   node render.mjs video out/promo.mp4   -> full H.264 MP4
// Set CHROME_PATH to use an existing headless Chrome (e.g. Playwright's chrome-headless-shell)
// instead of letting Remotion download one.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
import path from "path";

const [mode = "video", ...args] = process.argv.slice(2);
const browserExecutable = process.env.CHROME_PATH || null;
const id = process.env.COMPOSITION_ID || "Promo";

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
console.log(`${id}: ${composition.durationInFrames} frames @ ${composition.fps} fps`);

if (mode === "stills") {
  fs.mkdirSync("stills", { recursive: true });
  for (const f of args.map(Number)) {
    await renderStill({ composition, serveUrl, frame: f, output: `stills/f${f}.jpg`, imageFormat: "jpeg", jpegQuality: 80, scale: 0.5, browserExecutable });
    console.log("still", f);
  }
} else {
  const output = args[0] || "out/promo.mp4";
  let last = -10;
  await renderMedia({
    composition, serveUrl, codec: "h264", crf: 18, outputLocation: output, browserExecutable,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 100);
      if (p >= last + 10) { last = p; console.log(`progress ${p}%`); }
    },
  });
  console.log("done:", output);
}
