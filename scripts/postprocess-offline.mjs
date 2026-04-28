import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

async function main() {
  const root = process.cwd();
  const p = path.join(root, "dist", "index.html");
  let html = await readFile(p, "utf8");

  // 关键：Chrome 的 file:// 会拦截 module scripts；离线版改成普通 script
  html = html.replace(/<script\s+type="module"\s+crossorigin>/i, "<script>");
  html = html.replace(/<script\s+type="module"\s*>/i, "<script>");

  await writeFile(p, html, "utf8");
  console.log("postprocessed dist/index.html");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

