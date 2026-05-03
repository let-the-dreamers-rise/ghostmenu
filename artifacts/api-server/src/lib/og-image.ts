import { Resvg } from "@resvg/resvg-js";
import type { Logger } from "pino";

interface OgImageInput {
  dishName: string;
  tagline: string;
  restaurantName?: string | null;
  location?: string | null;
  dishImageDataUrl?: string | null;
}

const WIDTH = 1200;
const HEIGHT = 630;

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Word-wrap `text` into `maxLines` lines whose width (estimated by
 * `avgCharWidth * length`) does not exceed `maxWidth`. The last line is
 * truncated with an ellipsis if the text overflows.
 */
function wrapText(
  text: string,
  maxWidth: number,
  avgCharWidth: number,
  maxLines: number,
): string[] {
  const maxChars = Math.max(8, Math.floor(maxWidth / avgCharWidth));
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines) {
    const remainingWords = words.slice(
      lines.reduce((n, l) => n + l.split(" ").length, 0),
    );
    if (remainingWords.length > 0) {
      const last = lines[maxLines - 1]!;
      const trimmed =
        last.length > maxChars - 1
          ? `${last.slice(0, Math.max(0, maxChars - 2))}…`
          : `${last}…`;
      lines[maxLines - 1] = trimmed;
    }
  }
  return lines;
}

function buildSvg(input: OgImageInput): string {
  const dish = escapeXml(input.dishName.trim() || "Tonight's pick");
  const tagline = escapeXml(input.tagline.trim());
  const place = [input.restaurantName, input.location]
    .filter((s): s is string => Boolean(s && s.trim()))
    .map((s) => s.trim())
    .join(" · ");
  const placeText = place ? escapeXml(place) : "";

  const hasImage =
    typeof input.dishImageDataUrl === "string" &&
    input.dishImageDataUrl.startsWith("data:image/");

  // Layout: when there's a dish image, render it as a square on the right.
  // Text column shrinks accordingly.
  const textX = 80;
  const textColWidth = hasImage ? 620 : 1040;

  const dishLines = wrapText(dish, textColWidth, 40, 2);
  const dishFontSize = dishLines.length > 1 ? 76 : 92;
  const dishLineHeight = Math.round(dishFontSize * 1.05);

  const taglineLines = tagline
    ? wrapText(tagline, textColWidth, 18, 3)
    : [];
  const taglineFontSize = 30;
  const taglineLineHeight = Math.round(taglineFontSize * 1.3);

  const dishStartY = 230;
  const dishBlockHeight = dishLines.length * dishLineHeight;
  const taglineStartY = dishStartY + dishBlockHeight + 20;

  const dishTspans = dishLines
    .map(
      (line, i) =>
        `<tspan x="${textX}" dy="${i === 0 ? 0 : dishLineHeight}">${line}</tspan>`,
    )
    .join("");
  const taglineTspans = taglineLines
    .map((line, i) => {
      const prefix = i === 0 ? "&#8220;" : "";
      const suffix = i === taglineLines.length - 1 ? "&#8221;" : "";
      return `<tspan x="${textX}" dy="${i === 0 ? 0 : taglineLineHeight}">${prefix}${line}${suffix}</tspan>`;
    })
    .join("");

  const placeBlock = placeText
    ? `<text x="${textX}" y="540" font-family="-apple-system, 'Plus Jakarta Sans', sans-serif" font-size="26" fill="#5a3a30">${placeText}</text>`
    : "";

  const imageBlock = hasImage
    ? `<g>
         <rect x="730" y="80" width="390" height="390" rx="28" fill="#ffffff"/>
         <clipPath id="dishClip"><rect x="744" y="94" width="362" height="362" rx="18"/></clipPath>
         <image href="${input.dishImageDataUrl}" x="744" y="94" width="362" height="362" preserveAspectRatio="xMidYMid slice" clip-path="url(#dishClip)"/>
         <text x="925" y="500" text-anchor="middle" font-family="-apple-system, 'Plus Jakarta Sans', sans-serif" font-size="16" fill="#8a6a58">AI-rendered impression</text>
       </g>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbf3e7"/>
      <stop offset="100%" stop-color="#f1d9be"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>

  <g transform="translate(${textX} 90)">
    <text x="0" y="22" font-family="-apple-system, 'Plus Jakarta Sans', sans-serif" font-size="22" font-weight="700" fill="#d63a1a" letter-spacing="4">GHOSTMENU</text>
    <text x="0" y="80" font-family="-apple-system, 'Plus Jakarta Sans', sans-serif" font-size="22" fill="#5a3a30" letter-spacing="2">TONIGHT, GET THE</text>
  </g>

  <text x="${textX}" y="${dishStartY}" font-family="Georgia, 'Playfair Display', serif" font-size="${dishFontSize}" font-weight="700" fill="#2a1410">${dishTspans}</text>

  ${
    taglineTspans
      ? `<text x="${textX}" y="${taglineStartY}" font-family="Georgia, 'Playfair Display', serif" font-size="${taglineFontSize}" font-style="italic" fill="#3a2018">${taglineTspans}</text>`
      : ""
  }

  ${placeBlock}

  ${imageBlock}
</svg>`;
}

/**
 * Render a 1200x630 PNG OG/share image for a recommendation.
 * Throws on rasterization failure — callers should let the route handler
 * convert to an HTTP error.
 */
export async function renderRecommendationOgPng(
  input: OgImageInput,
  log: Logger,
): Promise<Buffer> {
  const startedAt = Date.now();
  const svg = buildSvg(input);
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: WIDTH },
    background: "#fbf3e7",
    font: {
      loadSystemFonts: true,
      defaultFontFamily: "DejaVu Sans",
    },
  });
  const png = resvg.render().asPng();
  log.info(
    { ms: Date.now() - startedAt, bytes: png.length },
    "Rendered recommendation OG png",
  );
  return Buffer.from(png);
}
