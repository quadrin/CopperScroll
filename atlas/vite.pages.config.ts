// The reviewed edition uses the normal React entry and a separate asset directory.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const here = fileURLToPath(new URL(".", import.meta.url));
const inputs = mkdtempSync(join(tmpdir(), "atlas-pages-"));
process.once("exit", () => rmSync(inputs, {recursive:true, force:true}));
const generator = process.env.ATLAS_MAP_EDITION === "expanded" ? "map-inputs.py" : "reviewed-inputs.py";
execFileSync("python3", ["-B", join(here,"scripts",generator), inputs], {stdio:"inherit"});

export default defineConfig({
  root: `${here}pages`,
  base: "/CopperScroll/atlas-site/",
  publicDir: join(inputs,"public"),
  envDir: inputs,
  define: {"import.meta.env.VITE_WSRP_PHOTO_SITE": JSON.stringify("")},
  plugins: [{
    name: "reviewed-atlas-inputs",
    enforce: "pre",
    load(id) {
      const path = id.split("?")[0];
      if (!path.startsWith(here+"app/")) return null;
      // Retain the original module ID so relative imports and JSX transforms work.
      const replacement = join(inputs,path.slice(here.length));
      if (existsSync(replacement)) return readFileSync(replacement, "utf8");
      return null;
    },
  },react()],
  resolve: { alias: { "@": here.replace(/\/$/, "") } },
  build: { outDir: resolve(here, process.env.ATLAS_SITE_OUT || "../atlas-site"), emptyOutDir: true },
});
