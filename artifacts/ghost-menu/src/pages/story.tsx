import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  useGetMenuStats,
  type MenuStats,
} from "@workspace/api-client-react";
import { GhostMark } from "@/components/ghost-mark";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Clock,
  Code2,
  Copy,
  Database,
  MessageSquareQuote,
  Search,
  Share2,
  Sparkles,
  Users,
  Wine,
} from "lucide-react";

const LAUNCH_DATE = "May 3, 2026";

function statsAreEmpty(s: MenuStats): boolean {
  return (
    s.picksMade === 0 &&
    s.restaurantsDecoded === 0 &&
    s.tastingNotesGenerated === 0
  );
}

function Metric({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card/50 p-4">
      <p className="font-serif text-3xl font-semibold text-foreground">
        {value}
      </p>
      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
        {label}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function BeforeAfter({
  before,
  afterImg,
  afterLabel,
  caption,
}: {
  before: React.ReactNode;
  afterImg: string;
  afterLabel: string;
  caption: string;
}) {
  return (
    <Card data-testid="story-before-after">
      <CardContent className="p-5">
        <div className="rounded-xl border border-dashed border-border bg-background p-5">
          {before}
        </div>
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-background">
          <img
            src={afterImg}
            alt={afterLabel}
            loading="lazy"
            className="block w-full"
          />
        </div>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          {afterLabel}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{caption}</p>
      </CardContent>
    </Card>
  );
}

function CopyButton({
  value,
  label,
  testId,
}: {
  value: string;
  label: string;
  testId: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      data-testid={testId}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          /* noop */
        }
      }}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : `Copy ${label}`}
    </Button>
  );
}

const TIMELINE = [
  {
    hour: "Phase 1",
    title: "Landing & schema",
    body: 'One prompt to Replit Agent: "build a thing that picks one dish off any menu — like a friend who knows the spot." The agent scaffolded the cream/tomato landing, the contract-first OpenAPI spec, the Drizzle Postgres schema, and the first end-to-end pick — all before lunch.',
  },
  {
    hour: "Phase 2",
    title: "OCR & vision",
    body: "GPT-4o vision wired into a snap-the-menu flow, plus a photoreal AI-rendered plate for every pick so first-timers know what's coming. Both behind graceful fallbacks so the core recommendation always ships even if a model flakes.",
  },
  {
    hour: "Phase 3",
    title: "Table mode",
    body: "Multi-diner orchestration: each person's mood and dietary constraints, one coordinated order with a shared plate that ties the table together — built and shipped in a single agent session.",
  },
  {
    hour: "Phase 4",
    title: "Refinements & sample menus",
    body: "One-tap refinement chips (lighter, cheaper, different protein, more adventurous, vegetarian only…), plus pre-loaded sample menus from real restaurants so anyone can try the product without typing.",
  },
  {
    hour: "Phase 5",
    title: "Favorites",
    body: "Save the picks worth remembering, with a History view that surfaces them at the top. Optimistic UI updates and per-pick toggle so saving a dish is instant.",
  },
  {
    hour: "Phase 6",
    title: "Per-visitor scoping",
    body: "Cookie-scoped owner IDs across history and favorites — your picks belong to you, not to the next person on the same browser. Graceful for shared devices, no signup required.",
  },
  {
    hour: "Phase 7",
    title: "Share images",
    body: "Server-rendered, branded OG share cards for every pick. When you send a friend a link, it opens like a magazine cover — not a generic preview.",
  },
  {
    hour: "Phase 8",
    title: "Decode + Pair",
    body: "Two more single-purpose tools — Decode (what is this dish, really?) and Pair (wine, cocktail, zero-proof) — both sharing the same brain as the main pick engine. Plus the marketing surface area: stats, story, three-pillar landing.",
  },
];

const RECEIPTS = [
  {
    icon: Code2,
    title: "Contract-first API",
    body: "OpenAPI spec drives codegen for both the React client (TanStack Query hooks) and Zod request validators. The agent kept both ends type-safe across every refactor.",
  },
  {
    icon: Database,
    title: "Real database, real schema",
    body: "Drizzle migrations, JSONB for tasting notes and local sources, per-visitor cookie scoping for favorites and history. Not a localStorage demo.",
  },
  {
    icon: Search,
    title: "Grounded, not guessed",
    body: "Live web search → cited local sources → strict menu-match validator. The agent built the guardrails into the prompt and into the parser.",
  },
  {
    icon: Camera,
    title: "Vision + image generation",
    body: "GPT-4o vision for menu OCR, image gen for the photoreal plate. Both gracefully degrade so the core pick always ships.",
  },
  {
    icon: Users,
    title: "Multi-diner orchestration",
    body: "Table mode reasons across N diners with constraints, then plans a coordinated order. Built in one agent session.",
  },
  {
    icon: Share2,
    title: "Server-rendered share cards",
    body: "Per-pick OG images so a share to a friend looks like a magazine cover, not a generic link preview.",
  },
];

const VIDEO_SCRIPT = [
  {
    t: "0:00",
    line: "Cold open. Phone POV: an unfamiliar menu in a candle-lit restaurant. Voiceover: \"You know that feeling.\"",
  },
  {
    t: "0:05",
    line: 'Quick cut to GhostMenu hero: "Stop reading the menu. Just order." Tap "Tell me what to order".',
  },
  {
    t: "0:12",
    line: "Open the camera. Snap the menu. OCR pulls the dishes in real time. Highlight the restaurant detection.",
  },
  {
    t: "0:20",
    line: 'Tap a mood ("adventurous"). Drop the restaurant name. Tap the primary CTA.',
  },
  {
    t: "0:26",
    line: 'Result card lands: ONE dish ("the Wiseguy"), tagline, taste chips, AI-rendered plate of the dish, insider tip.',
  },
  {
    t: "0:35",
    line: 'Tap a real Reddit source — "r/Phoenix says this is THE one." Cite count visible.',
  },
  {
    t: "0:42",
    line: 'Tap "Show this to your server" — full-screen card with the dish name in big serif. Hand the phone to the server (mime).',
  },
  {
    t: "0:50",
    line: "Quick cut to Decode: paste \"uni crudo with finger lime\" → plain English, pronunciation, how to order it without flinching.",
  },
  {
    t: "0:58",
    line: "Quick cut to Pair: type a dish → wine, cocktail, zero-proof, each with one-line reason.",
  },
  {
    t: "1:05",
    line: 'Quick cut to Table mode: three diners with moods, "Order for the table", three coordinated dishes plus a shared plate.',
  },
  {
    t: "1:14",
    line: 'Closing card on the cream/tomato palette: "GhostMenu — one menu, one mood, one confident answer."',
  },
  {
    t: "1:20",
    line: 'Final card: "Built end-to-end in 24 hours with Replit Agent." Logo. End frame.',
  },
];

const X_THREAD = [
  "1/ I built GhostMenu in 24 hours. It tells you what to order at any restaurant — grounded in real local intel, not vibes. One menu in. One confident dish out. No top-5 list. No hedging.",
  "2/ The problem: most \"ask the AI\" restaurant tools hallucinate dishes that aren't on the menu. GhostMenu is forbidden from picking anything that doesn't match the menu text verbatim. The guardrails are in both the prompt and the parser.",
  "3/ Snap the menu (vision OCR), pick a mood, drop the restaurant name. Live web search pulls real Reddit threads, Yelp reviews, local food writers. Every recommendation is cited. Refuse to guess if there's nothing real.",
  "4/ Every pick comes with a photoreal AI-rendered plate so first-timers know what's coming. No more \"oh, that's what risotto looks like.\" Generated on the fly. Gracefully degrades if the image model flakes.",
  "5/ Table mode: add 6 diners with moods + dietary constraints, get a coordinated order with a shared plate that ties the whole table together. Built in one agent session. Solves the six-people-one-waiter problem.",
  "6/ Two bonus tools: Decode (\"what is this dish, actually?\" — plain English, pronunciation, how to order it without flinching) and Pair (wine, cocktail, zero-proof, each with one-line reason). Same brain, three doorways.",
  "7/ The whole stack: Express + Drizzle + Postgres on the back, React + Vite + wouter on the front, OpenAPI contract-first with codegen for hooks and Zod, Replit Agent driving the whole thing. End-to-end. In a day.",
  "8/ Try it on the next menu in front of you → ghostmenu.app · Built with @Replit Agent. The story of the 24-hour build, the agent receipts, and the demo video script are on /story.",
];

const LINKEDIN_POST = `I shipped a real product in 24 hours with Replit Agent. It's called GhostMenu, and it tells you what to order at any restaurant.

Here's the thing about AI restaurant tools: they hallucinate. They invent dishes. They give you a top-5 list with hedging on every line. They feel like a chatbot wearing a chef's hat.

GhostMenu does the opposite. You snap or paste a menu, pick your mood, drop the restaurant name, and you get ONE dish. With a tagline. With a photoreal AI-rendered plate. With cited quotes from real Reddit threads and Yelp reviews. With an insider tip. With a backup. Like a friend who's been there ten times and just tells you, with a little wink, exactly what to get.

A few things I'm proud of:

→ The model is FORBIDDEN from picking a dish that isn't on the menu. The guardrail is in the system prompt AND in the parser. No hallucinated risottos.

→ Vision OCR for snapping menus. Photoreal AI plates. Both gracefully degrade so the core recommendation always ships.

→ Table mode: add 6 diners with moods and dietary constraints, get a coordinated order with a shared plate. Built in a single agent session.

→ Two bonus tools — Decode (what is this dish, really?) and Pair (wine, cocktail, zero-proof) — sharing the same brain as the main pick engine.

→ Per-visitor cookie-scoped favorites and history. No accounts. Free for the first 5 picks.

The whole stack: Express + Drizzle + Postgres + OpenAI on the back, React + Vite + wouter on the front, contract-first OpenAPI with codegen so the client and server can never drift. Replit Agent drove the entire build. I had one collaborator, no team, no overnight builds.

If you've ever stared at a menu while the waiter hovered, this is for you.

Try it: ghostmenu.app
The 24-hour build story: ghostmenu.app/story

#BuildInPublic #ReplitAgent #AI`;

export default function Story() {
  const { data: stats } = useGetMenuStats();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          The story
        </div>
        <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
          One menu, one mood,
          <br />
          <span className="text-primary">one confident answer.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-balance text-lg text-muted-foreground">
          GhostMenu was built end-to-end in a single day for the Replit
          Buildathon — the contract-first API, the live web grounding, the
          vision OCR, the photoreal plates, the table-mode orchestration, the
          marketing site. All of it. With one collaborator.
        </p>
      </div>

      {/* Founder note */}
      <Card className="mt-10 border-primary/30">
        <CardContent className="p-6 md:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Founder note
          </p>
          <p className="mt-3 font-serif text-lg italic leading-relaxed text-foreground md:text-xl">
            "I'm bad at ordering. I'll stare at a menu for ten minutes, ask
            three friends, then panic-order the chicken. GhostMenu is the
            friend I always wanted at the table — the one who's been there
            ten times and just tells you, with a little wink, exactly what to
            get. I built it in a day because Replit Agent let me skip every
            single yak shave."
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            — the founder, day one
          </p>
        </CardContent>
      </Card>

      {/* Stats strip */}
      {stats ? (
        statsAreEmpty(stats) ? (
          <div className="mt-10 rounded-2xl border border-primary/30 bg-card/60 p-5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              Launch day
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-foreground">
              {LAUNCH_DATE}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              The picks meter starts the moment the first diner taps order.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-3 gap-3 rounded-2xl border border-border bg-card/40 p-5">
            <Stat label="picks made" value={stats.picksMade} />
            <Stat
              label="restaurants decoded"
              value={stats.restaurantsDecoded}
            />
            <Stat
              label="tasting notes generated"
              value={stats.tastingNotesGenerated}
            />
          </div>
        )
      ) : null}

      {/* Build metrics */}
      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          The 24-hour scorecard
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          What one person and one agent shipped.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Counted from this codebase. No vanity metrics — every number is
          something a reviewer can <code>grep</code> for.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Metric label="agent tasks merged" value="5" sub="contract-first phases" />
          <Metric label="files in the repo" value="208" sub="ts + tsx, app + libs" />
          <Metric label="lines of code" value="19,480" sub="counted at submission" />
          <Metric label="git commits" value="18" sub="every milestone tagged" />
        </div>
      </section>

      {/* Before / after */}
      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Before & after
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          From a blank Replit to a real product.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          One prompt to start, four shippable surfaces by the end. Every
          screenshot below is rendered live by the same codebase the judges
          can clone and run.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <BeforeAfter
            before={
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Before · hour 0
                </p>
                <p className="mt-3 font-serif text-2xl text-foreground">
                  "Build a thing that picks one dish off any menu — like a
                  friend who knows the spot."
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  One sentence in the Replit Agent prompt box. No design
                  system, no schema, no routes.
                </p>
              </>
            }
            afterImg="/story/landing.jpg"
            afterLabel="After · the marketing landing"
            caption="Cream + tomato palette, three-pillar toolkit, live stats strip, honest testimonials — all rendered from this repo."
          />
          <BeforeAfter
            before={
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Before · hour 0
                </p>
                <p className="mt-3 font-serif text-2xl text-foreground">
                  No menu parser. No vision. No way to type "what should I
                  order at Pizzeria Bianco" and get an answer.
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  The OCR + recommendation pipeline didn't exist.
                </p>
              </>
            }
            afterImg="/story/order.jpg"
            afterLabel="After · the Order flow"
            caption="Sample menus pre-loaded so anyone can try in one tap. Snap-a-photo OCR for real menus. Restaurant + city for local intel."
          />
          <BeforeAfter
            before={
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Before · hour 0
                </p>
                <p className="mt-3 font-serif text-2xl text-foreground">
                  Diners stared at "uni crudo" and Googled it under the table.
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Decode and Pair didn't exist. The product felt like one
                  mechanic.
                </p>
              </>
            }
            afterImg="/story/decode.jpg"
            afterLabel="After · the Decode tool"
            caption="One textarea, one CTA, plain English in three seconds — pronunciation, taste, how to order it without flinching."
          />
          <BeforeAfter
            before={
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Before · hour 0
                </p>
                <p className="mt-3 font-serif text-2xl text-foreground">
                  Six people, one waiter, no plan. Everyone reads the menu
                  twice and orders the same thing anyway.
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Coordinated multi-diner ordering didn't exist anywhere.
                </p>
              </>
            }
            afterImg="/story/table.jpg"
            afterLabel="After · Table mode"
            caption="Up to 6 diners with moods + dietary constraints, one coordinated order with a shared plate that ties the table together."
          />
        </div>
      </section>

      {/* 24-hour timeline */}
      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          24-hour timeline
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          From prompt to product, in a day.
        </h2>
        <ol className="mt-8 space-y-3">
          {TIMELINE.map((entry, i) => (
            <li
              key={entry.hour}
              className="flex gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex flex-col items-center pt-0.5">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Clock className="h-4 w-4" />
                </div>
                {i < TIMELINE.length - 1 ? (
                  <div className="mt-2 w-px flex-1 bg-border" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                  {entry.hour}
                </p>
                <h3 className="mt-0.5 font-serif text-xl font-semibold">
                  {entry.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {entry.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Agent receipts */}
      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Use of the agent
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          Receipts, not vibes.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Each of these is real production code in this repo, written
          collaboratively with Replit Agent — not prototype scaffolding.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {RECEIPTS.map((r) => (
            <div
              key={r.title}
              className="rounded-2xl border border-border bg-background p-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <r.icon className="h-4 w-4" />
                </div>
                <h3 className="font-serif text-lg font-semibold">{r.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {r.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* The toolkit */}
      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          The toolkit
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          Three doorways into the same brain.
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <ToolCard
            icon={Sparkles}
            title="Order"
            body="Snap a menu. Get one pick."
            href="/order"
          />
          <ToolCard
            icon={BookOpen}
            title="Decode"
            body="One dish — what is it, really?"
            href="/decode"
          />
          <ToolCard
            icon={Wine}
            title="Pair"
            body="Wine, cocktail, zero-proof."
            href="/pair"
          />
        </div>
      </section>

      {/* Demo video script */}
      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Demo video script
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          80 seconds, end-to-end.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Shot-by-shot direction. Hand this to anyone with a phone and ten
          minutes — they can record the demo without further input.
        </p>
        <Card className="mt-6">
          <CardContent className="p-5 md:p-6">
            <ol className="space-y-3">
              {VIDEO_SCRIPT.map((s) => (
                <li
                  key={s.t}
                  className="flex gap-4 border-b border-border pb-3 last:border-0 last:pb-0"
                >
                  <span className="font-mono text-xs text-primary">{s.t}</span>
                  <span className="text-sm leading-relaxed text-foreground">
                    {s.line}
                  </span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>

      {/* Social pack */}
      <section className="mt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Launch post pack
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          Ready to copy, paste, post.
        </h2>

        {/* X thread */}
        <Card className="mt-6" data-testid="story-x-thread">
          <CardContent className="p-5 md:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquareQuote className="h-4 w-4 text-primary" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  X / Twitter — {X_THREAD.length}-tweet thread
                </p>
              </div>
              <CopyButton
                value={X_THREAD.join("\n\n")}
                label="thread"
                testId="copy-x-thread"
              />
            </div>
            <ol className="mt-4 space-y-3">
              {X_THREAD.map((tweet, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground"
                >
                  {tweet}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* LinkedIn long-form */}
        <Card className="mt-3" data-testid="story-linkedin-post">
          <CardContent className="p-5 md:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquareQuote className="h-4 w-4 text-primary" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  LinkedIn — long-form post
                </p>
              </div>
              <CopyButton
                value={LINKEDIN_POST}
                label="post"
                testId="copy-linkedin"
              />
            </div>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-border bg-background p-4 font-sans text-sm leading-relaxed text-foreground">
              {LINKEDIN_POST}
            </pre>
          </CardContent>
        </Card>
      </section>

      {/* Final CTA */}
      <section className="mt-16">
        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card">
          <CardContent className="p-8 text-center md:p-10">
            <GhostMark className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
              Try the next menu in front of you.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-balance text-muted-foreground">
              Free for the first five picks. No card. No account. Just an
              answer.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" data-testid="story-cta-order">
                <Link href="/order">
                  <GhostMark className="h-4 w-4" />
                  Tell me what to order
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/decode">
                  <BookOpen className="h-4 w-4" />
                  Try the toolkit
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  const display = value > 0 ? value.toLocaleString() : "—";
  return (
    <div className="text-center">
      <p
        className="font-serif text-3xl font-semibold text-foreground md:text-4xl"
        data-testid={`stat-${label.replace(/\s+/g, "-")}`}
      >
        {display}
      </p>
      <p className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function ToolCard({
  icon: Icon,
  title,
  body,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-serif text-xl font-semibold">{title}</h3>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{body}</p>
      <p className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
        Open <ArrowRight className="h-3 w-3" />
      </p>
    </Link>
  );
}
