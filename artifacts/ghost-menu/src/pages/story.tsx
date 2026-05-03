import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetMenuStats } from "@workspace/api-client-react";
import { GhostMark } from "@/components/ghost-mark";
import {
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Image as ImageIcon,
  MessageSquareQuote,
  Search,
  Share2,
  Sparkles,
  Users,
  Wine,
} from "lucide-react";

const TIMELINE = [
  {
    hour: "Hour 0",
    title: "The kernel",
    body: 'One prompt to Replit Agent: "build a thing that picks one dish off any menu — like a friend who knows the spot." Cream + tomato moodboard, mobile-first.',
  },
  {
    hour: "Hour 2",
    title: "First pick shipped",
    body: "Express + Drizzle + Postgres scaffolded by the agent. OpenAI structured output produces a single dish, tagline, insider tip, and backup. End-to-end in two hours.",
  },
  {
    hour: "Hour 5",
    title: "Grounded in real intel",
    body: "Added live web search across Reddit, Yelp, and local food press. The model is forbidden from picking a dish without a verbatim menu match — no hallucinated risottos.",
  },
  {
    hour: "Hour 9",
    title: "See the plate",
    body: "Vision OCR for snapping menus, plus a photoreal AI plate so first-timers know what's coming. Both behind feature flags so nothing breaks if a model flakes.",
  },
  {
    hour: "Hour 14",
    title: "Table mode",
    body: "Multi-diner orchestration: each person's mood and dietary constraints, one coordinated order with a shared plate. Solves the six-people-one-waiter problem.",
  },
  {
    hour: "Hour 19",
    title: "The toolkit",
    body: "Decode (what is this dish?) and Pair (what goes with it?) — two single-purpose tools that share the same brain as the main pick engine.",
  },
  {
    hour: "Hour 24",
    title: "Ship",
    body: "Refinement chips, favorites saved per-visitor, share dialog for the server, branded preview cards, marketing site, three-tier pricing. End-to-end product, day one.",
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
    line: "Open camera on a foreign menu. Tap shutter.",
  },
  {
    t: "0:08",
    line: "OCR pulls the dishes. Tap a mood. Add the restaurant name.",
  },
  {
    t: "0:14",
    line: 'One pick appears: dish, tagline, "what you\'ll taste", insider tip.',
  },
  {
    t: "0:22",
    line: "Tap a real Reddit source. Tap Pair → wine, cocktail, zero-proof.",
  },
  {
    t: "0:30",
    line: 'Switch to Table mode. Add three diners with moods. Tap "Order for the table".',
  },
  {
    t: "0:38",
    line: "Three coordinated dishes plus a shared plate. Hand the phone to the server.",
  },
  {
    t: "0:45",
    line: 'Card: "Built end-to-end with Replit Agent. 24 hours. One prompt to ship."',
  },
];

const SOCIAL = [
  {
    channel: "X / Twitter",
    body: "I built a friend-in-your-pocket who tells you what to order at any restaurant — grounded in real Reddit + Yelp local intel. End-to-end in a day with @Replit Agent. Try it on your next menu →",
  },
  {
    channel: "LinkedIn",
    body: "Most AI restaurant tools hallucinate dishes that aren't on the menu. GhostMenu refuses to. It pulls live local intel, validates against the actual menu, and gives you ONE confident pick — no top-5 list, no hedging. Built end-to-end in 24 hours with Replit Agent.",
  },
  {
    channel: "Hacker News",
    body: "Show HN: GhostMenu — One opinionated dish pick from any menu, grounded in cited Reddit/Yelp/local-press mentions. Vision OCR, photoreal AI plate, multi-diner table mode. Built in a day with Replit Agent — happy to talk about the agent + the prompt guardrails that block hallucinated dishes.",
  },
];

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
      ) : null}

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
          45 seconds, end-to-end.
        </h2>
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
        <div className="mt-6 space-y-3">
          {SOCIAL.map((s) => (
            <Card key={s.channel}>
              <CardContent className="p-5">
                <div className="flex items-center gap-2">
                  <MessageSquareQuote className="h-4 w-4 text-primary" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {s.channel}
                  </p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  {s.body}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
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
