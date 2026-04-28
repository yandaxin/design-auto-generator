export type TemplateId = "center_promo_v1";

export type CanvasId = "default" | "banner";

export type Canvas = {
  id: CanvasId;
  width: number;
  height: number;
  name: string;
};

export type TokenKind = "plain" | "highlight";

export type TextToken = {
  text: string;
  kind: TokenKind;
};

export type TextStyle = {
  fontFamily: string;
  fontSize: number;
  fontWeight: 400 | 600 | 700 | 800 | 900;
  fill: string;
  italic?: boolean;
  rotateDeg?: number;
  letterSpacing?: number;
  opacity?: number;
};

export type TitleLayout = {
  maxLines: number;
  lines: Array<{ tokens: TextToken[] }>;
  baseStyle: TextStyle;
  emphasizedStyle: Partial<TextStyle>; // used for highlight
};

export type SubtitleLayout = {
  enabled: boolean;
  text: string;
  style: TextStyle;
};

export type RenderSpec = {
  canvas: Canvas;
  background:
    | { type: "solid"; value: string }
    | { type: "image"; url: string; fallback: string };
  safeMargin: number;
  title: TitleLayout;
  subtitle: SubtitleLayout;
};

export type Inputs = {
  title: string;
  subtitle: string;
  templateId: TemplateId;
  backgroundUrl?: string;
};

export type DesignDocument = {
  id: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  inputs: Inputs;
  renders: Record<CanvasId, RenderSpec>;
};

