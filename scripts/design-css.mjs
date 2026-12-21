import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

// Keep the workbook's Tailwind 4 theme separate from the brand's Tailwind 3 build.
const css = readFileSync("design-system/src/app/globals.css", "utf8")
  .replace('@import "tailwindcss";', '@import "tailwind4" source(none);\n@source "./design-system/src";');
execFileSync(process.execPath, [
  "node_modules/@tailwindcss/cli/dist/index.mjs", "-i", "-", "-o", "public/design-system.css", "--minify"
], { input: css, stdio: ["pipe","inherit","inherit"] });
