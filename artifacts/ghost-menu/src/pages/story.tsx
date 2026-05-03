import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

const BEFORE_AFTER = [
  {
    title: "The product",
    before:
      '"Build a thing that picks one dish off any menu — like a friend who knows the spot." One sentence in the prompt box. No design system, no schema, no routes.',
    after:
      "Four surfaces (Order · Decode · Pair · Table), a result page with photoreal plates and cited local intel, share-ready OG images, history + favorites scoped per visitor. End-to-end.",
  },
  {
    title: "The data",
    before:
      "No database. No schema. No notion of what a 'pick' even was — just a vague idea of returning a dish name from a menu.",
    after:
      "Drizzle + Postgres with menus, picks, favorites, history. JSONB for tasting notes and cited sources. Cookie-scoped per visitor. Real migrations, real queries.",
  },
  {
    title: "The intelligence",
    before:
      'A blank LLM call that would happily hallucinate "truffle risotto" on a pizza menu and call it a confident pick.',
    after:
      "Live web search → cited local sources → strict menu-match validator. The model is forbidden from picking a dish not on the menu text. Guardrails in the prompt AND the parser.",
  },
  {
    title: "The surface area",
    before:
      "Zero. No landing, no nav, no brand. Tailwind defaults. Lorem ipsum if anything.",
    after:
      "Cream + tomato palette, serif display type, three-pillar landing, /story with founder note + timeline + agent receipts + video script + X thread, /pricing with three tiers.",
  },
];

const RECEIPTS = [
  {
    icon: Code2,
    title: "Contract-first API",
    body: "OpenAPI spec drives codegen for both the React client (TanStack Query hooks) and Zod request validators. The agent kept both ends type-safe across every refactor.",
    prompt:
      "Set up a contract-first OpenAPI workflow. Spec lives in a shared lib, codegen produces TanStack Query hooks for the client and Zod schemas the server uses to validate. Make it impossible for the client and server to drift.",
  },
  {
    icon: Database,
    title: "Real database, real schema",
    body: "Drizzle migrations, JSONB for tasting notes and local sources, per-visitor cookie scoping for favorites and history. Not a localStorage demo.",
    prompt:
      "Use Drizzle + Postgres. Schema for menus, picks, favorites. JSONB columns for tasting notes and cited local sources. Scope every read/write by an httpOnly visitor cookie — no accounts, but each visitor only ever sees their own picks.",
  },
  {
    icon: Search,
    title: "Grounded, not guessed",
    body: "Live web search → cited local sources → strict menu-match validator. The agent built the guardrails into the prompt and into the parser.",
    prompt:
      "The model is FORBIDDEN from picking a dish that isn't on the menu text verbatim. Put the guardrail in the system prompt AND in the response parser. If the model returns something not on the menu, refuse and surface a 422.",
  },
  {
    icon: Camera,
    title: "Vision + image generation",
    body: "GPT-4o vision for menu OCR, image gen for the photoreal plate. Both gracefully degrade so the core pick always ships.",
    prompt:
      "Wire GPT-4o vision into the snap-the-menu flow. After the pick lands, generate a photoreal plate of the recommended dish. Both must degrade gracefully — the core text recommendation always ships, even if vision or image gen fails.",
  },
  {
    icon: Users,
    title: "Multi-diner orchestration",
    body: "Table mode reasons across N diners with constraints, then plans a coordinated order. Built in one agent session.",
    prompt:
      "Build Table mode. Up to 6 diners, each with their own mood + dietary constraints. The model should plan a coordinated order — individual dishes plus one shared plate that ties the table together. One pass, one structured response.",
  },
  {
    icon: Share2,
    title: "Server-rendered share cards",
    body: "Per-pick OG images so a share to a friend looks like a magazine cover, not a generic link preview.",
    prompt:
      "Add server-rendered OG share images at /api/share/:id. Use @resvg/resvg-js. Crawlers (Twitter, iMessage, Slack) get a magazine-cover preview with the dish name and tagline. Browsers get the React app.",
  },
];

const VIDEO_SCRIPT = [
  {
    t: "0:00",
    line: 'COLD OPEN — black frame, total silence. White serif text fades in: "How long have you been staring at this menu?" Hold 2 sec. [SFX: a single restaurant murmur swells in.]',
  },
  {
    t: "0:03",
    line: 'CUT to phone POV, candle-lit table. Hand turns the menu. Eyes flick. The waiter\'s shoes appear in frame. [VO, dry]: "Yeah. That long."',
  },
  {
    t: "0:07",
    line: 'STUNT — phone slams onto the table. Camera shakes. Music drops in: lo-fi piano + bass kick. On-screen tag: "STOP READING THE MENU." [Beat.] "JUST ORDER."',
  },
  {
    t: "0:12",
    line: 'CUT to GhostMenu hero on the same phone. Crisp tap → camera opens. Hover the menu. OCR overlay races across dishes — "Margherita · Wiseguy · Rosa · Sonny Boy" — like Terminator targeting acquisition.',
  },
  {
    t: "0:19",
    line: 'Snap. The shutter sound is a real Leica click (not iPhone). Restaurant auto-detected: "Pizzeria Bianco · Phoenix, AZ." On-screen pop: "Locals back this." [Music: piano holds.]',
  },
  {
    t: "0:24",
    line: 'Mood selector pops. Thumb hovers over hungry, comfort, light, romantic — picks ADVENTUROUS. Big primary CTA throbs. Tap. [SFX: bassy whoosh.]',
  },
  {
    t: "0:30",
    line: 'RESULT CARD lands with a soft thump. "Get the WISEGUY." AI-rendered plate fades up — wood-roasted onion, smoked mozz, fennel sausage, glistening. Three taste chips animate in. [VO]: "One dish. Not five. Not maybe. One."',
  },
  {
    t: "0:38",
    line: 'STUNT #2 — split screen. Left: a Reddit screenshot ("the Wiseguy is the move, full stop — r/Phoenix"). Right: the GhostMenu citation card with the same quote, source-linked. Hard cut between them. Tag: "GROUNDED, NEVER GUESSED."',
  },
  {
    t: "0:46",
    line: 'Tap "Show this to your server." Phone goes full-bleed: dish name in 80pt serif, cream and tomato. Real waiter walks into frame. Phone hand-off. Waiter nods, smiles, leaves. [Music: single piano note.]',
  },
  {
    t: "0:54",
    line: 'WHIP-PAN to a different restaurant — sushi bar. Phone screen shows DECODE. Type "uni crudo with finger lime." Result in 2 seconds: pronunciation guide, taste in plain English, how to order without flinching. Diner mouths the word back: "ooh-nee."',
  },
  {
    t: "1:02",
    line: 'WHIP-PAN to wine glasses on a counter. Phone screen shows PAIR. Type the dish. Three columns slide up: wine / cocktail / zero-proof, each with one-line reason. Bartender nods at the wine pick.',
  },
  {
    t: "1:10",
    line: 'STUNT #3 — pull-back to a six-top dinner party. Six phones slide into frame in formation. Cut to TABLE mode: six diners, six moods, dietary chips. Tap "Order for the table." Six dishes + one shared plate animate into a single coordinated order card. [Music: kick drops back in.]',
  },
  {
    t: "1:20",
    line: 'BUTTON. Cream card. Big serif: "One menu. One mood. One confident answer." Tomato underline draws across. [Music: resolves to a single major chord and holds.]',
  },
  {
    t: "1:25",
    line: 'KICKER — black frame. White type, line by line: "Built end-to-end. In 24 hours. With Replit Agent." Logo bug bottom-right. URL: ghostmenu.app. [SFX: one final piano note. Cut to black.]',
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

export default function Story() {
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

      {/* Before & After */}
      <section className="mt-14" data-testid="story-before-after">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Before &amp; after — 24 hours
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          From a blank Replit to a real product.
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Hour 0 was one sentence in the agent prompt box. Hour 24 was four
          shippable surfaces, a real database, vision OCR, photoreal plates,
          and a marketing site. Same codebase, same day, one collaborator.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {BEFORE_AFTER.map((row) => (
            <div
              key={row.title}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {row.title}
              </p>
              <div className="mt-4 rounded-xl border border-dashed border-border bg-background p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Hour 0
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {row.before}
                </p>
              </div>
              <div className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                  Hour 24
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {row.after}
                </p>
              </div>
            </div>
          ))}
        </div>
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
          Each card pairs a shipped capability with the real prompt that drove
          it. Production code in this repo, written collaboratively with
          Replit Agent — not prototype scaffolding.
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
              <div className="mt-4 rounded-xl border border-dashed border-border bg-card/60 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                  Prompt to the agent
                </p>
                <p className="mt-1.5 font-mono text-[12px] leading-relaxed text-foreground">
                  {r.prompt}
                </p>
              </div>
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
