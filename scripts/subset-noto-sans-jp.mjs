import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.join(root, "src");
const fontDir = path.join(root, "src/fonts/notosansjp");
const charsFile = path.join(fontDir, "chars.txt");

const fontFile = path.join(fontDir, "NotoSansJP-site.woff2");
// ウェイトの範囲を絞って取ると補間の基準が変わり、輪郭が Google Fonts の配信と 1 ユニット未満ずれる
const WEIGHT_RANGE = "100..900";
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

async function sourceFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return sourceFiles(full);
      return /\.tsx?$/.test(entry.name) ? [full] : [];
    }),
  );
  return files.flat();
}

const ALWAYS_INCLUDED = "\u00a0\u3000";
const NAMED_ENTITIES = {
  nbsp: "\u00a0",
  copy: "\u00a9",
  reg: "\u00ae",
  trade: "\u2122",
  hellip: "\u2026",
  mdash: "\u2014",
  ndash: "\u2013",
  times: "\u00d7",
  larr: "\u2190",
  rarr: "\u2192",
  laquo: "\u00ab",
  raquo: "\u00bb",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
  middot: "\u00b7",
  yen: "\u00a5",
};

// 行の途中から始まるコメントまで消そうとすると、文字列の中の // や /* と区別できず文言を巻き込む
function stripComments(source) {
  const kept = [];
  let inBlock = false;
  for (const line of source.split("\n")) {
    const start = line.trimStart();
    if (inBlock) {
      if (line.includes("*/")) inBlock = false;
      continue;
    }
    if (start.startsWith("//")) continue;
    if (start.startsWith("/*") || start.startsWith("{/*")) {
      if (!start.includes("*/")) inBlock = true;
      continue;
    }
    kept.push(line);
  }
  return kept.join("\n");
}

function fromCodePoint(hex) {
  const code = Number.parseInt(hex, 16);
  return code <= 0x10ffff ? String.fromCodePoint(code) : "";
}

function decodeEscapes(source) {
  return source
    .replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})/g, (_, a, b, c) =>
      fromCodePoint(a ?? b ?? c),
    )
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => fromCodePoint(hex))
    .replace(/&#([0-9]+);/g, (_, decimal) => fromCodePoint(Number(decimal).toString(16)))
    .replace(/&([a-z]+);/g, (match, name) => NAMED_ENTITIES[name] ?? match);
}

function isRendered(char) {
  const code = char.codePointAt(0);
  if (code <= 0x7e) return false;
  if (code < 0xa0) return false;
  return (
    !/[\u200b-\u200f\u2028-\u202e\u2060\ufeff]/.test(char) && !(code >= 0xd800 && code <= 0xdfff)
  );
}

async function collectChars() {
  const chars = new Set(ALWAYS_INCLUDED);
  for (let code = 0x20; code <= 0x7e; code++) chars.add(String.fromCodePoint(code));
  for (const file of await sourceFiles(sourceDir)) {
    for (const char of decodeEscapes(stripComments(await readFile(file, "utf8")))) {
      if (isRendered(char)) chars.add(char);
    }
  }
  return [...chars].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join("");
}

async function check(chars) {
  const built = new Set(await readFile(charsFile, "utf8").catch(() => ""));
  const missing = [...chars].filter((char) => !built.has(char));
  if (missing.length === 0) return;
  console.error(
    `Noto Sans JP のサブセットに無い字があります: ${missing.join("")}\n` +
      "node scripts/subset-noto-sans-jp.mjs で作り直してください。",
  );
  process.exit(1);
}

async function build(chars) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@${WEIGHT_RANGE}&text=${encodeURIComponent(chars)}`;
  const response = await fetch(cssUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) throw new Error(`Google Fonts CSS: ${response.status}`);
  const urls = [...(await response.text()).matchAll(/url\(([^)]+)\)\s*format\('woff2'\)/g)];
  if (urls.length !== 1) throw new Error(`woff2 が 1 つではありません: ${urls.length}`);
  const url = urls[0][1];
  const font = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!font.ok) throw new Error(`woff2: ${font.status}`);
  const bytes = Buffer.from(await font.arrayBuffer());

  await mkdir(fontDir, { recursive: true });
  await writeFile(fontFile, bytes);
  console.log(`${path.basename(fontFile)} ${bytes.length} bytes`);
  await writeFile(charsFile, `${chars}\n`);
  console.log(`${[...chars].length} 字`);
}

const chars = await collectChars();
if (process.argv.includes("--check")) await check(chars);
else await build(chars);
