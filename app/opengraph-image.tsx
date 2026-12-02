import { ImageResponse } from "next/og";
import { site } from "@/lib/content";

// The card shown when the link is pasted into a chat or a post: the top of
// the site, orange with the wordmark, and a few project bubbles drifting in.
export const alt = `${site.name}, we build apps`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const MANDARIN = "#ff7f11";
const CREAM = "#fff4e2";
const INK = "#1b1410";
const PEACH = "#ffd2a6";
const LEAF = "#2f7d3b";

const TAGLINE = "We build apps.";

// The site's display font, fetched from Google Fonts. Asking for only the
// letters used keeps it small; with no browser user agent it answers with
// TrueType, which is what the image renderer can read. Cached, so the build
// can prerender the image: an uncached fetch here stalls the whole build.
async function unbounded(weight: number, text: string) {
  "use cache";
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Unbounded:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const src = /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/.exec(css);
  if (!src) throw new Error(`No Unbounded ${weight} font in: ${css}`);
  return fetch(src[1]).then((r) => r.arrayBuffer());
}

// Bubbles around the edges, partly off the card: [left, top, diameter, colour].
const bubbles: [number, number, number, string][] = [
  [-70, -90, 260, INK],
  [150, 40, 90, PEACH],
  [990, -60, 200, PEACH],
  [1110, 150, 120, INK],
  [-40, 480, 180, LEAF],
  [880, 500, 220, INK],
  [1080, 420, 90, CREAM],
  [190, 560, 110, PEACH],
];

export default async function Image() {
  const [heavy, bold] = await Promise.all([
    unbounded(900, site.name),
    unbounded(700, TAGLINE),
  ]);
  const letters = site.name.split("");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: MANDARIN,
          position: "relative",
        }}
      >
        {bubbles.map(([left, top, d, colour], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left,
              top,
              width: d,
              height: d,
              borderRadius: "50%",
              background: colour,
              display: "flex",
            }}
          >
            {/* the same little highlight the bubbles on the site have */}
            <div
              style={{
                position: "absolute",
                left: d * 0.2,
                top: d * 0.14,
                width: d * 0.2,
                height: d * 0.12,
                borderRadius: "50%",
                background: "rgba(255, 255, 255, .4)",
                transform: "rotate(-30deg)",
              }}
            />
          </div>
        ))}

        <div
          style={{
            display: "flex",
            fontFamily: "Unbounded",
            fontWeight: 900,
            fontSize: 176,
            lineHeight: 1,
            letterSpacing: "-0.01em",
            color: CREAM,
          }}
        >
          {letters.map((letter, i) =>
            i === 1 ? (
              // The first o is a mandarin, as on the site: counter filled in, a leaf on top.
              <div key={i} style={{ display: "flex", position: "relative" }}>
                {letter}
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "58.5%",
                    width: 88,
                    height: 70,
                    marginLeft: -44,
                    marginTop: -35,
                    borderRadius: "50%",
                    background: CREAM,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: 30,
                    width: 35,
                    height: 19,
                    background: LEAF,
                    borderRadius: "0 100% 0 100%",
                    transform: "rotate(-18deg)",
                    transformOrigin: "0 100%",
                  }}
                />
              </div>
            ) : (
              <div key={i} style={{ display: "flex" }}>
                {letter}
              </div>
            ),
          )}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 36,
            padding: "18px 40px",
            borderRadius: 999,
            background: INK,
            color: CREAM,
            fontFamily: "Unbounded",
            fontWeight: 700,
            fontSize: 40,
            letterSpacing: "-0.02em",
          }}
        >
          {TAGLINE}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Unbounded", data: heavy, weight: 900, style: "normal" },
        { name: "Unbounded", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
