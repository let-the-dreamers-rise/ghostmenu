import { openai } from "@workspace/integrations-openai-ai-server";
import type { LocalSourceRecord } from "@workspace/db";
import type { Logger } from "pino";

const SOURCE_VALUES = ["reddit", "yelp", "blog", "news"] as const;
type SourceKind = (typeof SOURCE_VALUES)[number];

function isSourceKind(value: unknown): value is SourceKind {
  return typeof value === "string" && (SOURCE_VALUES as readonly string[]).includes(value);
}

interface LocalIntelInput {
  restaurantName: string;
  location?: string | undefined;
  cuisineContext?: string | undefined;
  menuText: string;
}

const SYSTEM = `You are a research assistant who finds REAL public mentions of a specific restaurant.
Use the web_search tool to look for what real people are saying on Reddit, Yelp, local food blogs, and local news outlets.
You MUST only return quotes that come from real, public, citeable URLs you actually retrieved with web_search.
Never fabricate, invent, or paraphrase content from sources you didn't read. If you can't find anything real, return an empty array.`;

function buildPrompt(input: LocalIntelInput): string {
  const parts: string[] = [];
  parts.push(`Restaurant: ${input.restaurantName}`);
  if (input.location) parts.push(`Location: ${input.location}`);
  if (input.cuisineContext) parts.push(`Cuisine context: ${input.cuisineContext}`);
  parts.push("");
  parts.push("Menu (for matching dishes that locals mention):");
  parts.push(input.menuText.slice(0, 4000));
  parts.push("");
  parts.push(
    "Search the web (Reddit threads, Yelp reviews, local food blogs, local news) for what real people say about this specific restaurant — especially which dishes they recommend or warn against.",
  );
  parts.push(
    "Return up to 4 of the most useful, dish-specific snippets. Prefer dish-specific opinions over general vibes.",
  );
  parts.push("");
  parts.push(
    `Respond with ONLY a JSON object of the form: {"sources":[{"quote":"...","source":"reddit|yelp|blog|news","sourceUrl":"https://...","sourceTitle":"..."}]}.`,
  );
  parts.push(
    "If you genuinely cannot find real, citeable mentions, respond with {\"sources\":[]} — never invent quotes.",
  );
  return parts.join("\n");
}

interface ResponsesOutputItem {
  type?: string;
  content?: Array<{ type?: string; text?: string }>;
}

function extractText(response: unknown): string {
  if (response && typeof response === "object" && "output_text" in response) {
    const ot = (response as { output_text?: unknown }).output_text;
    if (typeof ot === "string" && ot.trim() !== "") return ot;
  }
  if (response && typeof response === "object" && "output" in response) {
    const out = (response as { output?: ResponsesOutputItem[] }).output;
    if (Array.isArray(out)) {
      const buf: string[] = [];
      for (const item of out) {
        if (item?.type === "message" && Array.isArray(item.content)) {
          for (const c of item.content) {
            if ((c?.type === "output_text" || c?.type === "text") && typeof c.text === "string") {
              buf.push(c.text);
            }
          }
        }
      }
      if (buf.length > 0) return buf.join("\n");
    }
  }
  return "";
}

function tryParseJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // try to find a JSON object inside markdown / prose
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function normalize(parsed: unknown, log: Logger): LocalSourceRecord[] {
  if (!parsed || typeof parsed !== "object") return [];
  const rawSources = (parsed as { sources?: unknown }).sources;
  if (!Array.isArray(rawSources)) return [];

  const out: LocalSourceRecord[] = [];
  for (const item of rawSources) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const quote = typeof r.quote === "string" ? r.quote.trim() : "";
    const source = r.source;
    const sourceUrl = typeof r.sourceUrl === "string" ? r.sourceUrl.trim() : "";
    const sourceTitle = typeof r.sourceTitle === "string" ? r.sourceTitle.trim() : "";

    if (!quote || !sourceUrl || !sourceTitle || !isSourceKind(source)) {
      log.warn({ item }, "Skipping malformed local source");
      continue;
    }
    if (!/^https?:\/\//i.test(sourceUrl)) {
      log.warn({ sourceUrl }, "Skipping local source with non-http URL");
      continue;
    }
    // Per-source provenance check: reject mismatched labels (e.g. a
    // "reddit" citation pointing at yelp.com) so we don't ship bogus
    // attribution.
    let host = "";
    try {
      host = new URL(sourceUrl).hostname.toLowerCase();
    } catch {
      log.warn({ sourceUrl }, "Skipping local source with unparseable URL");
      continue;
    }
    const expectedHost: Record<SourceKind, RegExp | null> = {
      reddit: /(^|\.)reddit\.com$/,
      yelp: /(^|\.)yelp\.com$/,
      blog: null,
      news: null,
    };
    const pat = expectedHost[source];
    if (pat && !pat.test(host)) {
      log.warn({ source, host }, "Source label does not match host; dropping");
      continue;
    }
    out.push({ quote, source, sourceUrl, sourceTitle });
    if (out.length >= 4) break;
  }
  return out;
}

export async function fetchLocalIntel(
  input: LocalIntelInput,
  log: Logger,
): Promise<LocalSourceRecord[]> {
  const restaurant = input.restaurantName.trim();
  if (!restaurant) return [];

  const prompt = buildPrompt({ ...input, restaurantName: restaurant });

  log.info(
    { restaurant, location: input.location ?? null },
    "Fetching local intel via web-search",
  );

  // The OpenAI Responses API supports the built-in `web_search` tool.
  // Errors here propagate so the analyze route can fail loud — we never
  // silently degrade a grounded request to an ungrounded recommendation.
  const response: unknown = await openai.responses.create({
    model: "gpt-4.1",
    tools: [{ type: "web_search" }],
    tool_choice: "auto",
    input: [
      { role: "system", content: SYSTEM },
      { role: "user", content: prompt },
    ],
  } as Parameters<typeof openai.responses.create>[0]);

  const text = extractText(response);
  if (!text) {
    throw new Error("Local intel web search returned no text content");
  }

  const parsed = tryParseJson(text);
  if (!parsed) {
    log.warn({ text: text.slice(0, 400) }, "Local intel response was not JSON");
    throw new Error("Local intel web search returned non-JSON content");
  }

  const sources = normalize(parsed, log);
  log.info({ count: sources.length }, "Local intel sources resolved");
  return sources;
}
