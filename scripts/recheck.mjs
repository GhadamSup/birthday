// Reliable recheck: for each candidate class, does it appear (substring) in ANY .tsx file?
// Substring in a JSX className literal == used.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

function walk(d) {
  let o = [];
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) o = o.concat(walk(p));
    else if (p.endsWith(".tsx")) o.push(p);
  }
  return o;
}
const tsx = walk("src").map((f) => readFileSync(f, "utf8")).join("\n");

// pull the candidate list from the previous (buggy) run by re-scanning css definitions
function walkAll(d) {
  let o = [];
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) o = o.concat(walkAll(p));
    else o.push(p);
  }
  return o;
}
const PSEUDO = new Set(["hover","focus","active","visited","first-child","last-child","nth-child","not","disabled","checked","before","after","focus-visible","empty","only-child","placeholder","selection","root","media","supports","layer","scope","container","global","document"]);
const defined = new Set();
for (const f of walkAll("src").filter((x) => x.endsWith(".css"))) {
  for (const m of readFileSync(f, "utf8").matchAll(/(?<=[\s,{:>)])\.([a-z][a-z0-9-]*)/gi)) {
    if (PSEUDO.has(m[1]) || /^\d/.test(m[1])) continue;
    defined.add(m[1]);
  }
}

const used = [], dead = [];
for (const c of defined) {
  (tsx.includes(c) ? used : dead).push(c);
}
console.log("TRULY DEAD (no substring in any .tsx): " + dead.length);
console.log(dead.sort().join("\n"));
console.log("\n--- used-but-maybe-legacy (spot check) count: " + used.length);
