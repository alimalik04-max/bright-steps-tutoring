/* Run after the hourly price changes in the hub:  node tools/rate.mjs 35
   The pages already follow the hub by themselves once they open. This also updates the price that is written
   in the files, which Google and link previews read, and which shows if the hub can't be reached. */
import fs from "node:fs"; import path from "node:path";
const root = path.resolve(import.meta.dirname, ".."), to = Number(process.argv[2]);
if (!Number.isInteger(to) || to < 20 || to > 200) throw new Error("Give a whole hourly price from 20 to 200, like: node tools/rate.mjs 35");
const js = path.join(root, "assets/site.js"), code = fs.readFileSync(js, "utf8");
const offer = code.match(/offer: \{ on: \w+, percent: (\d+), endsOn: "[\d-]+", maxLessons: (\d+) \}/), pct = Number(offer[1]), most = Number(offer[2]);
const money = n => "$" + (Math.round(n * 100) / 100).toLocaleString("en-CA", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const less = n => n * (1 - Math.min(4, most) / 4 * pct / 100);
const words = { rate: money(to), rate2: money(to * 2), online4: money(to * 4), online4Offer: money(less(to * 4)), home4: money(to * 8), home4Offer: money(less(to * 8)) };
fs.writeFileSync(js, code.replace(/^(\s*rate: )\d+/m, (_, a) => a + to));
for (const page of fs.readdirSync(root).filter(f => f.endsWith(".html"))) {
  const file = path.join(root, page), was = fs.readFileSync(file, "utf8");
  const now = was
    .replace(/(data-(?:set|price)="(\w+)"[^>]*>)\$[\d.,]+(?=<| a week<)/g, (all, start, key) => key in words ? start + words[key] : all)
    .replace(/\$\d+( an hour|\/hour| per hour)/g, (all, tail) => money(to) + tail)
    .replace(/("priceRange": ")\$\d+(?=-)/, (_, a) => a + money(to)) // the first of the two prices Google reads
    .replace(/(id="total">)\$[\d.,]+/, (_, a) => a + words.online4);
  if (now !== was) { fs.writeFileSync(file, now); console.log("updated " + page); }
}
console.log(`Hourly price is ${money(to)}. Now run node tools/stamp.mjs`);
