import { ImageResponse } from "next/og";
import { siteName } from "@/data/site";

export const alt = `${siteName} — Generative AI Developer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "54px 65px", color: "#EDEDEF", backgroundColor: "#0A0A0B", backgroundImage: "radial-gradient(ellipse at 90% 20%, #29292e 0%, #0A0A0B 70%)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #45454c", paddingBottom: 23 }}>
        <svg width="112" height="64" viewBox="0 0 112 64" fill="none">
          <defs><linearGradient id="metal" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".35" stopColor="#D9D9DE" /><stop offset=".60" stopColor="#8E8E96" /><stop offset=".78" stopColor="#F2F2F4" /><stop offset="1" stopColor="#A7A7AF" /></linearGradient></defs>
          <path fill="url(#metal)" fillRule="evenodd" d="M4 10h31l10 10v18L35 48H18v6H4V10Zm14 12v14h13l3-3v-8l-3-3H18ZM60 10h21l10 10v7H77v-3l-2-2h-9l-3 3v14l3 3h9l2-2v-3h14v7L81 54H60L49 43V21l11-11Z" />
          <circle cx="103" cy="47" r="7" fill="#C8FF3D" />
        </svg>
        <span style={{ color: "#C8FF3D", fontSize: 24, letterSpacing: "0.15em" }}>HYDERABAD</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
        <span style={{ fontSize: 48, color: "#EDEDEF", letterSpacing: "-0.04em" }}>{siteName}</span>
        <span style={{ fontSize: 82, lineHeight: 1.08, letterSpacing: "-0.04em", fontWeight: 800, backgroundImage: "linear-gradient(180deg, #FFFFFF 15%, #D9D9DE 35%, #8E8E96 60%, #F2F2F4 78%, #A7A7AF 100%)", backgroundClip: "text", color: "transparent" }}>GENERATIVE AI DEVELOPER</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", borderTop: "1px solid #45454c", paddingTop: 24, fontSize: 25, gap: 15 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: "#C8FF3D" }} />
        <span style={{ color: "#c4c4cc" }}>AI agents, RAG apps and automations</span>
      </div>
    </div>,
    size,
  );
}
