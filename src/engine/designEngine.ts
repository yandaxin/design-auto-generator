import type { Canvas, CanvasId, DesignDocument, Inputs, RenderSpec, TextStyle, TextToken } from "./types";
import { OFFLINE_BG_DATA_URLS, OFFLINE_FONT_TTF_DATA_URL } from "./offlineAssets.generated";

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`;
}

function nowIso() {
  return new Date().toISOString();
}

const CANVASES: Record<CanvasId, Canvas> = {
  default: { id: "default", width: 750, height: 600, name: "头图" },
  banner: { id: "banner", width: 710, height: 140, name: "Banner" },
};

function parseHighlightMarkup(raw: string): TextToken[] {
  // 语法：用 [[...]] 标记高亮内容（可多段），例如：限时[[5折]] 立减[[100]]
  const s = String(raw ?? "");
  const out: TextToken[] = [];
  const re = /\[\[([\s\S]*?)\]\]/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      const plain = s.slice(last, idx);
      if (plain) out.push({ text: plain, kind: "plain" });
    }
    const hi = String(m[1] ?? "");
    if (hi) out.push({ text: hi, kind: "highlight" });
    last = idx + m[0].length;
  }
  if (last < s.length) {
    const tail = s.slice(last);
    if (tail) out.push({ text: tail, kind: "plain" });
  }
  const trimmed = out.flatMap((t) => (t.text ? [t] : []));
  if (trimmed.length === 0) return [{ text: "请输入文字", kind: "plain" }];
  return trimmed;
}

function baseStyles(canvasId: CanvasId): { title: TextStyle; subtitle: TextStyle } {
  const fontFamily =
    '"YuanHei", "造字工房元黑", "ZaoZiGongFang YuanHei", "PingFang SC", "Noto Sans SC", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
  const isBanner = canvasId === "banner";
  return {
    title: {
      fontFamily,
      fontSize: isBanner ? 26 : 48,
      fontWeight: 700,
      fill: "#000000",
      letterSpacing: 0,
    },
    subtitle: {
      fontFamily,
      fontSize: isBanner ? 52 : 100,
      fontWeight: 700,
      fill: "#000000",
      letterSpacing: 0,
    },
  };
}

function buildRenderSpec(inputs: Inputs, canvasId: CanvasId): RenderSpec {
  const canvas = CANVASES[canvasId];
  const safeMargin = 0;
  const { title: titleBase, subtitle: subtitleBase } = baseStyles(canvasId);

  const rawTitle = String(inputs.title ?? "");
  const rawSubtitle = String(inputs.subtitle ?? "");

  const titleTokens = parseHighlightMarkup(rawTitle);
  const subtitleTokens = parseHighlightMarkup(rawSubtitle);

  // 这里按你的 PRD：固定坐标（不做自动换行与自动排版）
  const emphasizedStyle: Partial<TextStyle> = {
    fill: "#ff6435",
  };

  return {
    canvas,
    safeMargin,
    background:
      canvasId === "banner"
        ? { type: "solid", value: "#ffffff" }
        : {
            type: "image",
            url: String(inputs.backgroundUrl ?? "/bg/background-1.png"),
            fallback: "#ffffff",
          },
    title: {
      maxLines: 1,
      lines: [{ tokens: titleTokens }],
      baseStyle: titleBase,
      emphasizedStyle,
    },
    subtitle: {
      enabled: true,
      text: rawSubtitle,
      style: subtitleBase,
      // 渲染层会改为 tokens 方式，这里保留 text 兼容
    },
  };
}

export function createDesignDocument(inputs: Inputs): DesignDocument {
  const iso = nowIso();
  const id = uid("de");
  return {
    id,
    createdAt: iso,
    updatedAt: iso,
    inputs: {
      templateId: inputs.templateId ?? "center_promo_v1",
      title: String(inputs.title ?? ""),
      subtitle: String(inputs.subtitle ?? ""),
      backgroundUrl: inputs.backgroundUrl,
    },
    renders: {
      default: buildRenderSpec(inputs, "default"),
      banner: buildRenderSpec(inputs, "banner"),
    },
  };
}

function isHighlightedToken(t: TextToken) {
  return t.kind === "highlight";
}

function escapeXml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function bgToSvgFill(bg: RenderSpec["background"]) {
  if (bg.type === "solid") return { defs: "", fill: bg.value, image: "" };
  if (bg.type === "image") {
    const image = `<image href="${escapeXml(bg.url)}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />`;
    return { defs: "", fill: bg.fallback, image };
  }
  return { defs: "", fill: "#ffffff", image: "" };
}

function lineToTspans(tokens: TextToken[], base: TextStyle, highlighted: Partial<TextStyle>) {
  const fontFamily = base.fontFamily;
  const letterSpacing = base.letterSpacing ?? 0;

  return tokens
    .map((token) => {
      const isHi = isHighlightedToken(token);
      const style = isHi ? { ...base, ...highlighted } : base;
      return `<tspan font-family="${escapeXml(fontFamily)}" font-size="${style.fontSize}" font-weight="${style.fontWeight}" fill="${escapeXml(style.fill)}" letter-spacing="${letterSpacing}">${escapeXml(token.text)}</tspan>`;
    })
    .join("");
}

export function renderSpecToSvg(
  spec: RenderSpec,
  opts?: {
    backgroundDataUrl?: string | null;
    fontDataUrl?: string | null;
  },
) {
  const { canvas } = spec;
  const w = canvas.width;
  const h = canvas.height;
  const bg = bgToSvgFill(spec.background);
  const { defs, fill } = bg;
  const bgImage =
    spec.background.type === "image" && opts?.backgroundDataUrl
      ? `<image href="${escapeXml(opts.backgroundDataUrl)}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />`
      : bg.image;

  const TITLE_X = canvas.id === "banner" ? 36 : 70;
  const TITLE_Y = canvas.id === "banner" ? 54 : 180;
  const SUB_X = canvas.id === "banner" ? 36 : 70;
  const SUB_Y = canvas.id === "banner" ? 112 : 285;

  // 右倾（类似斜体）：在 SVG 坐标系里用负角度更符合“向右倾”
  const SKEW_X_DEG = -4;
  // 横向倾斜（类似斜体）：用 translate 保证以文本锚点为基准倾斜
  const titleTransform = `transform="translate(${TITLE_X} ${TITLE_Y}) skewX(${SKEW_X_DEG}) translate(${-TITLE_X} ${-TITLE_Y})"`;
  const subtitleTransform = `transform="translate(${SUB_X} ${SUB_Y}) skewX(${SKEW_X_DEG}) translate(${-SUB_X} ${-SUB_Y})"`;

  const strokeColor = "#FFFFFF";
  const strokeWidth = 6;

  const titleLine = spec.title.lines[0]?.tokens ?? [{ text: "请输入主标题", kind: "plain" as const }];
  const subtitleTokens = parseHighlightMarkup(spec.subtitle.text);

  const titleTspansFill = lineToTspans(titleLine, spec.title.baseStyle, spec.title.emphasizedStyle);
  const titleTspansStroke = lineToTspans(
    titleLine,
    { ...spec.title.baseStyle, fill: "none" },
    { ...spec.title.emphasizedStyle, fill: "none" },
  );

  const subtitleTspansFill = lineToTspans(subtitleTokens, spec.subtitle.style, spec.title.emphasizedStyle);
  const subtitleTspansStroke = lineToTspans(
    subtitleTokens,
    { ...spec.subtitle.style, fill: "none" },
    { ...spec.title.emphasizedStyle, fill: "none" },
  );

  const outlineAttrs = `stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round" paint-order="stroke fill"`;

  // 两层文本：先描边（fill=none），再填充（fill=black/橙）
  const titleText = [
    `<text x="${TITLE_X}" y="${TITLE_Y}" text-anchor="start" dominant-baseline="alphabetic" ${titleTransform} ${outlineAttrs}>${titleTspansStroke}</text>`,
    `<text x="${TITLE_X}" y="${TITLE_Y}" text-anchor="start" dominant-baseline="alphabetic" ${titleTransform}>${titleTspansFill}</text>`,
  ].join("");

  const subtitleText = [
    `<text x="${SUB_X}" y="${SUB_Y}" text-anchor="start" dominant-baseline="alphabetic" ${subtitleTransform} ${outlineAttrs}>${subtitleTspansStroke}</text>`,
    `<text x="${SUB_X}" y="${SUB_Y}" text-anchor="start" dominant-baseline="alphabetic" ${subtitleTransform}>${subtitleTspansFill}</text>`,
  ].join("");

  const fontFace =
    opts?.fontDataUrl
      ? `<style><![CDATA[
@font-face{
  font-family:"YuanHei";
  src:url("${opts.fontDataUrl}") format("truetype");
  font-weight:700;
  font-style:normal;
}
]]></style>`
      : "";

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`,
    `<defs>${defs}${fontFace}</defs>`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${fill}"/>`,
    bgImage,
    titleText,
    subtitleText,
    `</svg>`,
  ].join("");
}

export function exportSvgAsFile(filename: string, svg: string) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function svgToPngBlob(svg: string, width: number, height: number): Promise<Blob> {
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    // 同源资源（/bg/background.png /fonts/...) 在本地 dev server 下可正常渲染
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("SVG rasterize failed"));
      img.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not supported");
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png");
    });
    return blob;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("read blob failed"));
    reader.readAsDataURL(blob);
  });
}

export async function exportSpecAsPngFile(filename: string, spec: RenderSpec) {
  let bgDataUrl: string | null = null;
  if (spec.background.type === "image") {
    try {
      const res = await fetch(spec.background.url);
      if (res.ok) {
        bgDataUrl = await blobToDataUrl(await res.blob());
      }
    } catch {
      bgDataUrl = null;
    }
  }

  let fontDataUrl: string | null = null;
  try {
    const res = await fetch("/fonts/造字工房元黑体.ttf");
    if (res.ok) {
      fontDataUrl = await blobToDataUrl(await res.blob());
    }
  } catch {
    fontDataUrl = null;
  }

  // 离线（file:// 或资源缺失）兜底：用内嵌的 dataURL
  if (!fontDataUrl && OFFLINE_FONT_TTF_DATA_URL) {
    fontDataUrl = OFFLINE_FONT_TTF_DATA_URL;
  }
  if (!bgDataUrl && spec.background.type === "image") {
    const k = spec.background.url as keyof typeof OFFLINE_BG_DATA_URLS;
    const v = OFFLINE_BG_DATA_URLS[k];
    if (v) bgDataUrl = v;
  }

  const svg = renderSpecToSvg(spec, { backgroundDataUrl: bgDataUrl, fontDataUrl });
  const blob = await svgToPngBlob(svg, spec.canvas.width, spec.canvas.height);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

