import { ImageResponse } from "next/og";
import { CRESCENT, moon } from "@/lib/moon";
import { site } from "@/lib/site";

export const alt = `${site.name}, next to a moon drawn in characters`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function font(family: string) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}`)).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
  if (!url) throw new Error(`No font file for ${family}`);
  return (await fetch(url)).arrayBuffer();
}

export default async function Image() {
  const [stix, mono] = await Promise.all([font("STIX+Two+Text:wght@500"), font("Geist+Mono:wght@400")]);
  const { night, day } = moon(CRESCENT);
  const sheet = { position: "absolute", top: 75, right: 70, fontFamily: "Mono", fontSize: 16, lineHeight: 1.2, whiteSpace: "pre" } as const;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#050505", padding: "0 80px" }}>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Stix" }}>
          <div style={{ fontSize: 60, letterSpacing: "-0.02em", color: "#f0f0f0" }}>{site.name}</div>
          <div style={{ fontSize: 29, color: "#929292", marginTop: 18 }}>Computer science engineering, Ensimag</div>
        </div>
        <div style={{ ...sheet, color: "#484848" }}>{night}</div>
        <div style={{ ...sheet, color: "#b4b4b4" }}>{day}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Stix", data: stix, weight: 500 },
        { name: "Mono", data: mono, weight: 400 },
      ],
    },
  );
}
