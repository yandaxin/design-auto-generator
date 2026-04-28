import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function mimeFromExt(p) {
  const ext = path.extname(p).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".ttf") return "font/ttf";
  return "application/octet-stream";
}

function toDataUrl(buf, mime) {
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function main() {
  const root = process.cwd();
  const fontPath = path.join(root, "public", "fonts", "造字工房元黑体.ttf");
  const bg1 = path.join(root, "public", "bg", "background-1.png");
  const bg2 = path.join(root, "public", "bg", "background-2.png");
  const bg3 = path.join(root, "public", "bg", "background-3.png");

  const tryRead = async (p) => {
    try {
      const b = await readFile(p);
      return toDataUrl(b, mimeFromExt(p));
    } catch {
      return null;
    }
  };

  const font = await tryRead(fontPath);
  const b1 = await tryRead(bg1);
  const b2 = await tryRead(bg2);
  const b3 = await tryRead(bg3);

  const out = `// 由 scripts/embed-assets.mjs 自动生成（不要手改）。
export const OFFLINE_FONT_TTF_DATA_URL = ${font ? JSON.stringify(font) : "null"};

export const OFFLINE_BG_DATA_URLS = {
  "/bg/background-1.png": ${b1 ? JSON.stringify(b1) : "null"},
  "/bg/background-2.png": ${b2 ? JSON.stringify(b2) : "null"},
  "/bg/background-3.png": ${b3 ? JSON.stringify(b3) : "null"},
};
`;

  await writeFile(path.join(root, "src", "engine", "offlineAssets.generated.ts"), out, "utf8");
  console.log("generated src/engine/offlineAssets.generated.ts");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

