import { readFile, writeFile, unlink } from "node:fs/promises";

// A custom Vite destination is a preview. Never copy a stale distribution
// to the repository homepage when the build has been redirected.
if (process.env.ATLAS_SITE_OUT) {
  console.log("Custom Atlas output. Skipping repository homepage preparation.");
  process.exit(0);
}

const built = new URL("../../atlas-site/index.html", import.meta.url);
const homepage = new URL("../../index.html", import.meta.url);
const restrictedComparison = new URL("../../atlas-site/research/qumran-video-comparison.html", import.meta.url);

// Pages serves the same built atlas at the repository root and at /atlas-site/.
const html = (await readFile(built, "utf8")).replace('href="./favicon.svg"', 'href="/CopperScroll/atlas-site/favicon.svg"');
await writeFile(homepage, html);
await unlink(restrictedComparison).catch(error => {
  if (error.code !== "ENOENT") throw error;
});
