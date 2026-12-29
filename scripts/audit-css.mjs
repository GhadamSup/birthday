// One-off audit: unused CSS classes, unimported css, never-imported files, unreferenced public assets.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const norm = (p) => p.replace(/\\/g, "/");

const cssFiles = walk("src").filter((f) => f.endsWith(".css")).map(norm);
const tsFiles = walk("src").filter((f) => /\.(tsx?|ts)$/.test(f)).map(norm);
const allTextFiles = [...cssFiles, ...tsFiles, "index.html"];
const blobs = allTextFiles.map((f) => [f, readFileSync(f, "utf8")]);

// ---- 1. CSS class defined -> does the class word ever appear in raw source text? (conservative: misspells still count as used)
const PSEUDO = new Set(["hover","focus","active","visited","first-child","last-child","nth-child","not","disabled","checked","before","after","focus-visible","empty","only-child","placeholder","selection","root","media","supports","layer","scope","container","global","document"]);
const defined = new Map();
for (const f of cssFiles) {
  const text = blobs.find(([b]) => b === f)[1];
  for (const m of text.matchAll(/(?<=[\s,{:>)])\.([a-z][a-z0-9-]*)/gi)) {
    const cls = m[1];
    if (PSEUDO.has(cls) || /^\d/.test(cls)) continue;
    if (!defined.has(cls)) defined.set(cls, new Set());
    defined.get(cls).add(f);
  }
}
function occurs(c) {
  const re = new RegExp("[" + String.fromCharCode(34, 39, 96, 32) + "]+" + c + "(?=$|" + "[" + String.fromCharCode(34, 39, 96, 32) + "]+" + ")");
  for (const [, s] of blobs) if (re.test(s)) return true;
  // dynamic string concat: className={x ? "a b" : ...} etc — covered above; but also CSS-scoped refs (parent class in CSS rules) don't count.
  return false;
}
const unusedClasses = [...defined.entries()].filter(([c]) => !occurs(c));
console.log("=== UNUSED CSS CLASSES (" + unusedClasses.length + ") ===");
for (const [c, files] of unusedClasses) console.log("  " + c.padEnd(34) + [...files].join(" , "));

// ---- 2. css files not imported in main.tsx
const main = blobs.find(([f]) => f === "src/main.tsx")[1];
const imported = new Set([...main.matchAll(/import\s+"([^"]+\.css)"/g)].map((m) => norm(m[1]).replace(/^\.\//, "src/")));
console.log("\n=== CSS NOT IMPORTED ===");
for (const f of cssFiles) if (!imported.has(f)) console.log("  " + f);

// ---- 3. source files never imported
const refs = new Map();
for (const [f, s] of blobs) {
  if (!/\.(tsx?|ts)$/.test(f)) continue;
  for (const m of s.matchAll(/from\s+"(\.[^"]+)"/g)) {
    const target = m[1].replace(/\.(tsx?|ts)$/, "");
    refs.set(norm(path.join(path.dirname(f), target)), (refs.get(norm(path.join(path.dirname(f), target))) || 0) + 1);
  }
}
console.log("\n=== SOURCE FILES NEVER IMPORTED ===");
for (const f of tsFiles) {
  const bare = f.replace(/\.(tsx|ts)$/, "");
  if (f === "src/main.tsx") continue;
  if (!(refs.get(f) > 0) && !(refs.get(bare) > 0)) console.log("  " + f);
}

// ---- 4. public assets never referenced by basename
const publicFiles = walk("public");
const hay = blobs.map(([, s]) => s).join("\n");
console.log("\n=== PUBLIC ASSETS NEVER REFERENCED (by basename) ===");
for (const p of publicFiles) {
  const rel = norm(p).replace("public/", "");
  const base = path.basename(rel);
  const variants = [base, base.replace(/ /g, "%20"), norm(rel).replace(/ /g, "%20")];
  const hit = variants.some((v) => hay.includes(v));
  if (!hit) console.log("  " + rel + "  (" + (statSync(p).size / 1024).toFixed(1) + " KB)");
}
