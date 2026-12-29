// Compute the true dead-class set (substring-unused AND not dynamically-built), dry-run.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

function walk(d) {
  let o = [];
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) o.push(...walk(f)); else o.push(f);
  }
  return o;
}
const norm = (s) => s.replace(/\\/g, "/");
const srcCode = walk("src").filter((f) => /\.(tsx|ts)$/.test(f)).map((f) => readFileSync(f, "utf8")).join("\n");
const tsx = srcCode; // alias

const PSEUDO = new Set(["hover","focus","active","visited","first-child","last-child","nth-child","not","disabled","checked","before","after","focus-visible","empty","only-child","placeholder","selection","root","media","supports","layer","scope","container","global","document"]);

// classes built at runtime — never appear as a literal, but ARE applied. Protect them.
const DYNAMIC = new Set([
  "island-step-0","island-step-1","island-step-2","island-step-3",
  "cc-airplane","cc-wifi","cc-bluetooth","cc-cellular",
  "sample-light","sample-dark","sample-system",
]);

const cssFiles = walk("src").filter((f) => f.endsWith(".css")).map(norm);
const defined = new Set();
for (const f of cssFiles)
  for (const m of readFileSync(f, "utf8").matchAll(/(?<=[\s,{:>)])\.([a-z][a-z0-9-]*)/gi))
    if (!PSEUDO.has(m[1]) && !/^\d/.test(m[1])) defined.add(m[1]);

const dead = [...defined].filter((c) => !tsx.includes(c) && !DYNAMIC.has(c)).sort();
console.log("Dynamic survivors that ARE defined in CSS (kept):",
  [...DYNAMIC].filter((d) => defined.has(d)).join(", ") || "(none)");
console.log("\nTRUE DEAD (" + dead.length + "):");
for (const c of dead) console.log("  " + c);
