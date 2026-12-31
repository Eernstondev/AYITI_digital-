import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const shareSize = { width: 1200, height: 630 };

/** Image montrée quand un lien du site est partagé sur WhatsApp ou Facebook. */
export async function shareImage({ title, text, tag }: { title: string; text?: string; tag?: string }) {
  const font = (weight: 400 | 700) => readFile(join(process.cwd(), `assets/libre-franklin-${weight}.ttf`));
  const [regular, bold] = await Promise.all([font(400), font(700)]);
  const size = title.length > 60 ? 74 : title.length > 34 ? 92 : 116;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fff", color: "#000", padding: "64px 0 0 72px", fontFamily: "Franklin" }}>
        <div style={{ display: "flex", fontSize: 38, fontWeight: 700, letterSpacing: -1 }}>Ayiti Digital</div>
        <div style={{ display: "flex", fontSize: size, fontWeight: 700, lineHeight: 1, letterSpacing: size * -0.045, paddingRight: 72 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#b5121b", color: "#fff", height: 132, padding: "0 72px 0 48px", fontSize: 40 }}>
          <span>{text ?? "Ansanm pou yon Ayiti dijital."}</span>
          {tag && <span style={{ fontWeight: 700, fontSize: 56, letterSpacing: -2 }}>{tag}</span>}
        </div>
      </div>
    ),
    { ...shareSize, fonts: [{ name: "Franklin", data: regular, weight: 400 }, { name: "Franklin", data: bold, weight: 700 }] },
  );
}
