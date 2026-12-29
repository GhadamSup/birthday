// One-shot: removes CSS rules whose selectors can only match dead classes.
// Uses PostCSS (already in node_modules via vite). Safe invariant: a rule is
// removed only when EVERY comma-separated selector part contains at least one
// class token AND all of its class tokens are in the dead set. Dynamic
// runtime classes are protected.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";

function walk(d, ext) {
  let o = [];
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) o.push(...walk(f, ext));
    else if (ext.includes(path.extname(f))) o.push(f);
  }
  return o;
}
const norm = (s) => s.replace(/\\/g, "/");

const PSEUDO = new Set(["hover","focus","active","visited","first-child","last-child","nth-child","not","disabled","checked","before","after","focus-visible","empty","only-child","placeholder","selection","root","media","supports","layer","scope","container","global","document"]);

// class names that are built at runtime (cc-${name}, island-step-${n}, sample-${mode})
const DYNAMIC = new Set([
  "island-step-0","island-step-1","island-step-2","island-step-3",
  "cc-airplane","cc-wifi","cc-bluetooth","cc-cellular",
  "sample-light","sample-dark","sample-system",
]);

const srcCode = walk("src", [".ts", ".tsx"]).map((f) => readFileSync(f, "utf8")).join("\n");

// dead = defined in CSS, absent from all source, not dynamic
const defined = new Set();
for (const f of walk("src", [".css"]))
  for (const m of readFileSync(f, "utf8").matchAll(/(?<=[\s,{:>)])\.([a-z][a-z0-9-]*)/gi))
    if (!PSEUDO.has(m[1]) && !/^\d/.test(m[1])) defined.add(m[1]);
const dead = new Set([...defined].filter((c) => !srcCode.includes(c) && !DYNAMIC.has(c)));

let removedRules = 0;
for (const f of walk("src", [".css"])) {
  const text = readFileSync(f, "utf8");
  const root = postcss.parse(text, { from: norm(f) });
  root.walkRules((rule) => {
    const parts = rule.selectors.map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    const allDead = parts.every((part) => {
      const cls = [...part.matchAll(/\.([a-z0-9-]+)/gi)].map((m) => m[1]);
      return cls.length > 0 && cls.every((c) => PSEUDO.has(c) || dead.has(c));
    });
    if (allDead) { rule.remove(); removedRules++; }
  });
  // drop at-rules that became empty (e.g. @media with no rules left)
  root.walkAtRules((at) => {
    if (at.nodes && at.nodes.length === 0) at.remove();
  });
  const out = root.toString();
  if (out !== text) writeFileSync(f, out + "\n");
}
console.log("dead classes: " + dead.size + " | rules removed: " + removedRules);
