import { useMemo, useState } from "react";
import { createDesignDocument, exportSpecAsPngFile, renderSpecToSvg } from "../engine/designEngine";
import type { DesignDocument, TemplateId } from "../engine/types";

function cn(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(" ");
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        border: "1px solid rgba(0,0,0,0.08)",
        background: "#FFFFFF",
        color: "rgba(0,0,0,0.72)",
        borderRadius: 999,
        padding: "6px 10px",
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {children}
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 12, fontWeight: 900, color: "rgba(0,0,0,0.80)", letterSpacing: 0.2 }}>
      {children}
    </div>
  );
}

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
      <div style={{ fontSize: 12, fontWeight: 900, color: "rgba(0,0,0,0.78)" }}>{children}</div>
      {hint ? <div style={{ fontSize: 12, color: "rgba(0,0,0,0.42)" }}>{hint}</div> : null}
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{
        width: "100%",
        boxSizing: "border-box",
        borderRadius: 14,
        border: "1px solid rgba(0,0,0,0.10)",
        background: "#FFFFFF",
        color: "rgba(0,0,0,0.86)",
        padding: "10px 12px",
        outline: "none",
        fontSize: 14,
        fontWeight: 800,
      }}
    />
  );
}

function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "ghost" }) {
  const tone = props.tone ?? "ghost";
  return (
    <button
      {...props}
      style={{
        borderRadius: 14,
        padding: "10px 12px",
        border:
          tone === "primary" ? "1px solid rgba(255,100,53,0.55)" : "1px solid rgba(0,0,0,0.10)",
        background:
          tone === "primary"
            ? "linear-gradient(135deg, #FF6435 0%, #FF4D3A 55%, #FF7A2E 100%)"
            : "#FFFFFF",
        color: tone === "primary" ? "#FFFFFF" : "rgba(0,0,0,0.82)",
        fontWeight: 950,
        fontSize: 13,
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.55 : 1,
        whiteSpace: "nowrap",
      }}
    />
  );
}

export function App() {
  const [templateId, setTemplateId] = useState<TemplateId>("center_promo_v1");
  const [title, setTitle] = useState("主标题[[高亮]]示例");
  const [subtitle, setSubtitle] = useState("副标题[[可高亮]]示例");
  const [backgroundUrl, setBackgroundUrl] = useState<string>("/bg/background-1.png");
  const [doc, setDoc] = useState<DesignDocument>(() =>
    createDesignDocument({ templateId, title, subtitle, backgroundUrl }),
  );

  const svgs = useMemo(() => {
    const poster = renderSpecToSvg(doc.renders.default);
    const banner = renderSpecToSvg(doc.renders.banner);
    return { poster, banner };
  }, [doc]);

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: 20,
        boxSizing: "border-box",
        color: "rgba(0,0,0,0.85)",
        background:
          "radial-gradient(900px 520px at 15% 0%, rgba(255,100,53,0.18) 0%, rgba(255,255,255,0) 60%), radial-gradient(900px 520px at 85% 10%, rgba(255,178,66,0.18) 0%, rgba(255,255,255,0) 62%), linear-gradient(180deg, #FFF7F2 0%, #F7F8FA 40%, #F6F7F9 100%)",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 16, fontWeight: 950, letterSpacing: -0.3 }}>Design Auto Generator</div>
          </div>
        </div>

        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 420px", gap: 16 }}>
          <main
            style={{
              borderRadius: 18,
              border: "1px solid rgba(0,0,0,0.08)",
              background: "rgba(255,255,255,0.78)",
              padding: 14,
              overflow: "hidden",
              boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
              <SectionTitle>图片预览</SectionTitle>
              <div style={{ fontSize: 12, color: "rgba(0,0,0,0.45)" }}>
                docId：
                <span
                  style={{
                    marginLeft: 6,
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                  }}
                >
                  {doc.id}
                </span>
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 950, color: "rgba(0,0,0,0.78)" }}>头图</div>
                <div style={{ fontSize: 12, color: "rgba(0,0,0,0.45)" }}>750×600</div>
              </div>
              <div
                style={{
                  marginTop: 8,
                  width: "100%",
                  aspectRatio: "750 / 600",
                  borderRadius: 16,
                  overflow: "hidden",
                  background: "#FFFFFF",
                  border: "1px solid rgba(0,0,0,0.08)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <div
                  className={cn("svgWrap")}
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "grid",
                    placeItems: "center",
                  }}
                  // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: svgs.poster }}
                />
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 950, color: "rgba(0,0,0,0.78)" }}>Banner</div>
                <div style={{ fontSize: 12, color: "rgba(0,0,0,0.45)" }}>710×140</div>
              </div>
              <div
                style={{
                  marginTop: 8,
                  width: "100%",
                  aspectRatio: "710 / 140",
                  borderRadius: 16,
                  overflow: "hidden",
                  background: "#FFFFFF",
                  border: "1px solid rgba(0,0,0,0.08)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <div
                  className={cn("svgWrap")}
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "grid",
                    placeItems: "center",
                  }}
                  // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: svgs.banner }}
                />
              </div>
            </div>
          </main>

          <aside
            style={{
              borderRadius: 18,
              border: "1px solid rgba(0,0,0,0.08)",
              background: "rgba(255,255,255,0.78)",
              padding: 14,
              boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
              <SectionTitle>输入与导出</SectionTitle>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              <div>
                <FieldLabel hint={`${title.trim().length}/30`}>主标题</FieldLabel>
                <div style={{ marginTop: 8 }}>
                  <Input
                    value={title}
                    maxLength={30}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="用 [[...]] 标记高亮，例如：限时[[5折]]"
                  />
                </div>
              </div>

              <div>
                <FieldLabel hint={`${subtitle.trim().length}/40`}>副标题</FieldLabel>
                <div style={{ marginTop: 8 }}>
                  <Input
                    value={subtitle}
                    maxLength={40}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="用 [[...]] 标记高亮，例如：立减[[100]]"
                  />
                </div>
              </div>

              <div>
                <FieldLabel>模板（结构层）</FieldLabel>
                <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {(["center_promo_v1"] as TemplateId[]).map((id) => (
                    <button
                      key={id}
                      onClick={() => setTemplateId(id)}
                      style={{
                        borderRadius: 999,
                        padding: "8px 10px",
                        border: "1px solid rgba(0,0,0,0.10)",
                        background: templateId === id ? "rgba(255,100,53,0.14)" : "#FFFFFF",
                        color: "rgba(0,0,0,0.82)",
                        fontSize: 12,
                        fontWeight: 950,
                        cursor: "pointer",
                      }}
                    >
                      {id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel>背景（可选）</FieldLabel>
                <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                  {[
                    { id: "b1", label: "背景1", url: "/bg/background-1.png" },
                    { id: "b2", label: "背景2", url: "/bg/background-2.png" },
                    { id: "b3", label: "背景3", url: "/bg/background-3.png" },
                  ].map((bg) => {
                    const active = backgroundUrl === bg.url;
                    return (
                      <button
                        key={bg.id}
                        onClick={() => setBackgroundUrl(bg.url)}
                        style={{
                          borderRadius: 14,
                          padding: 10,
                          border: active ? "1px solid rgba(255,100,53,0.55)" : "1px solid rgba(0,0,0,0.10)",
                          background: active ? "rgba(255,100,53,0.10)" : "#FFFFFF",
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        <div style={{ fontSize: 12, fontWeight: 950, color: "rgba(0,0,0,0.82)" }}>{bg.label}</div>
                        <div style={{ marginTop: 6, fontSize: 11, color: "rgba(0,0,0,0.45)" }}>
                          {bg.url.replace("/bg/", "")}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: "rgba(0,0,0,0.52)", lineHeight: 1.5 }}>
                  请把背景图片放到 `public/bg/`：`background-1.png` / `background-2.png` / `background-3.png`。
                </div>
              </div>

              <div
                style={{
                  borderRadius: 14,
                  border: "1px dashed rgba(0,0,0,0.18)",
                  background: "rgba(255,100,53,0.06)",
                  padding: 12,
                  color: "rgba(0,0,0,0.62)",
                  fontSize: 12,
                  lineHeight: 1.6,
                }}
              >
                主标题固定坐标：x=70 y=180（48px）；副标题：x=70 y=285（100px）。两行文字均：黑色填充 + 白色外描边 6px，右倾（skewX -4°）。
              </div>

              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Button
                  tone="ghost"
                  onClick={() => {
                    setDoc(createDesignDocument({ templateId, title, subtitle, backgroundUrl }));
                  }}
                >
                  生成图片
                </Button>
                <Button
                  tone="primary"
                  onClick={async () => {
                    await exportSpecAsPngFile(`design-auto-${doc.id}-750x600.png`, doc.renders.default);
                    await exportSpecAsPngFile(`design-auto-${doc.id}-710x140.png`, doc.renders.banner);
                  }}
                >
                  下载 PNG（2张）
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

