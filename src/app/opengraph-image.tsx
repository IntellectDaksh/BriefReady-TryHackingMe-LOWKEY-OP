import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Lockin â€” Every client brief, locked before work.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #07111f 0%, #0d2238 55%, #123c5c 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "#0f9a6e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            âœ“
          </div>
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>
            Lockin
          </span>
          <span
            style={{
              marginLeft: 12,
              fontSize: 16,
              padding: "6px 14px",
              borderRadius: 999,
              background: "rgba(75, 199, 244, 0.16)",
              color: "#7cddff",
              fontWeight: 600,
            }}
          >
            Scope-Lock Redliner
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 960 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Every client brief, locked before work.
          </div>
          <div style={{ fontSize: 26, color: "#cbd5e1", lineHeight: 1.4 }}>
            Anchor confirmed requirements to exact quotes, flag vague buzzwords &amp; missing specs, and export SHA-256 locked SOWs.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 18, color: "#94a3b8" }}>
          <span>5 Creative Disciplines</span>
          <span>â€¢</span>
          <span>Text, Voice, PDF &amp; OCR</span>
          <span>â€¢</span>
          <span>SOW PDF, Linear, Jira &amp; Notion</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
