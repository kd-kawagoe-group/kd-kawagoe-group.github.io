// content.js の中で、英語（_en）も辞書もなく、翻訳が必要な日本語の文章を一覧にする。
// 使い方: node tools/list-untranslated.mjs        （足りない文章を表示）
//         node tools/list-untranslated.mjs --json  （translations.json の雛形を出力）
import { readFileSync } from "node:fs";
import vm from "node:vm";
const root = new URL("..", import.meta.url).pathname;
const ctx = {}; vm.createContext(ctx);
vm.runInContext(readFileSync(root + "content.js", "utf8") + "\nthis.SITE = SITE;", ctx);
const S = ctx.SITE;
let seed = {}; try { seed = JSON.parse(readFileSync(root + "translations.json", "utf8")); } catch {}
const mainJs = readFileSync(root + "assets/main.js", "utf8");
const UI = new Set([...mainJs.match(/const UI = \{[\s\S]*?\n  \};/)[0].matchAll(/"([^"]+)":/g)].map((m) => m[1]));
const JA = /[぀-ヿ㐀-鿿]/;
const KEYS = ["title", "text", "note", "badge", "skills", "bio", "lead", "group", "role", "status"];
const out = new Set();
(function collect(o) {
  if (Array.isArray(o)) return o.forEach(collect);
  if (!o || typeof o !== "object") return;
  for (const [k, v] of Object.entries(o)) {
    if (KEYS.includes(k) && !o[k + "_en"]) [].concat(v).forEach((x) => { if (typeof x === "string" && JA.test(x) && !UI.has(x)) out.add(x); });
    else if (v && typeof v === "object" && k !== "sites" && k !== "links") collect(v);
  }
})(S);
const missing = [...out].filter((x) => !seed[x]);
if (process.argv.includes("--json")) console.log(JSON.stringify(Object.fromEntries(missing.map((x) => [x, ""])), null, 2));
else { console.log(`翻訳が必要な文章: ${out.size}件 / 翻訳ファイルに未登録: ${missing.length}件\n`); missing.forEach((x, i) => console.log(`${i + 1}. ${JSON.stringify(x)}`)); }
