interface ShareHtmlInput {
  id: string;
  dishName: string;
  tagline: string;
  restaurantName?: string | null;
  location?: string | null;
  origin: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Build a tiny HTML document for a /api/share/:id share landing page.
 *
 * Crawlers (Twitter, iMessage, Slack, Facebook, etc.) parse the meta tags
 * directly from this server response — no JS execution required.
 *
 * Humans get redirected to the SPA route /result/:id immediately via both
 * `<meta http-equiv="refresh">` (works without JS) and `location.replace`.
 */
export function buildShareHtml(input: ShareHtmlInput): string {
  const dish = input.dishName.trim() || "Tonight's pick";
  const tagline = input.tagline.trim();
  const place = [input.restaurantName, input.location]
    .filter((s): s is string => Boolean(s && s.trim()))
    .map((s) => s.trim())
    .join(", ");

  const restaurantSuffix = input.restaurantName
    ? ` at ${input.restaurantName.trim()}${
        input.location ? `, ${input.location.trim()}` : ""
      }`
    : "";
  const title = `GhostMenu: get the ${dish}${restaurantSuffix}`;
  const description = tagline
    ? `"${tagline}" — backed by real local intel.`
    : "The one dish to order, backed by real local intel.";

  const ogImage = `${input.origin}/api/menu/recommendations/${input.id}/og.png`;
  const shareUrl = `${input.origin}/api/share/${input.id}`;
  const resultUrl = `${input.origin}/result/${input.id}`;

  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeOgImage = escapeHtml(ogImage);
  const safeShareUrl = escapeHtml(shareUrl);
  const safeResultUrl = escapeHtml(resultUrl);
  const safePlace = place ? escapeHtml(place) : "";
  const safeDish = escapeHtml(dish);
  const safeTagline = tagline ? escapeHtml(tagline) : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <link rel="canonical" href="${safeResultUrl}" />

    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="GhostMenu" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:image" content="${safeOgImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:url" content="${safeShareUrl}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${safeOgImage}" />

    <meta http-equiv="refresh" content="0; url=${safeResultUrl}" />
    <style>
      body { font-family: -apple-system, "Plus Jakarta Sans", sans-serif; background: #fbf3e7; color: #2a1410; margin: 0; padding: 48px 24px; text-align: center; }
      h1 { font-family: Georgia, serif; font-size: 28px; margin: 0 0 8px; }
      p { color: #5a3a30; margin: 8px 0; }
      a { color: #d63a1a; }
    </style>
  </head>
  <body>
    <h1>${safeDish}</h1>
    ${safeTagline ? `<p>&ldquo;${safeTagline}&rdquo;</p>` : ""}
    ${safePlace ? `<p>${safePlace}</p>` : ""}
    <p><a href="${safeResultUrl}">Open this pick on GhostMenu &rarr;</a></p>
    <script>window.location.replace(${JSON.stringify(resultUrl)});</script>
  </body>
</html>`;
}
