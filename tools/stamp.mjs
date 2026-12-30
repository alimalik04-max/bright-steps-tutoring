/* Run after changing anything in assets/:  node tools/stamp.mjs
   Puts a short code after each .css and .js address in the pages, like assets/site.js?v=1a2b3c4d.
   The code changes when the file does, so a returning visitor never gets a new page with an old script. */
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto";
const root = path.resolve(import.meta.dirname, "..");
let changed = 0;
for (const page of fs.readdirSync(root).filter(f => f.endsWith(".html"))) {
  const was = fs.readFileSync(path.join(root, page), "utf8");
  const now = was.replace(/((?:src|href)="\/?assets\/)([\w-]+\.(?:css|js))(?:\?v=\w*)?"/g, (all, start, file) =>
    `${start}${file}?v=${createHash("sha256").update(fs.readFileSync(path.join(root, "assets", file))).digest("hex").slice(0, 8)}"`);
  if (now !== was) { fs.writeFileSync(path.join(root, page), now); changed++; }
}
console.log(`${changed} page${changed === 1 ? "" : "s"} updated`);
