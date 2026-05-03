import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GhostMark } from "@/components/ghost-mark";
import {
  useGetMenuStats,
  type MenuStats,
} from "@workspace/api-client-react";

const LAUNCH_DATE = "May 3, 2026";

function statsAreEmpty(s: MenuStats): boolean {
  return (
    s.picksMade === 0 &&
    s.restaurantsDecoded === 0 &&
    s.tastingNotesGenerated === 0
  );
}
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Image as ImageIcon,
  MessageSquareQuote,
  Quote,
  Search,
  Sparkles,
  Users,
  Utensils,
  Wine,
  Zap,
} from "lucide-react";

export default function Landing() {
  const { data: stats } = useGetMenuStats();
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 via-background to-background" />
        <div
          className="absolute inset-x-0 top-0 -z-10 h-[420px] opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--primary)) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
          aria-hidden
        />
        <div className="mx-auto max-w-3xl px-4 pb-12 pt-12 text-center md:pt-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            The end of menu paralysis
          </div>
          <h1 className="mt-5 font-serif text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Stop reading the menu.
            <br />
            <span className="text-primary">Just order.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-lg text-muted-foreground md:text-xl">
            GhostMenu is a confident local friend in your pocket. Snap the menu,
            tell us your mood, and get one opinionated pick — grounded in what
            real people actually say about the place.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full text-base sm:w-auto" data-testid="cta-hero-order">
              <Link href="/order">
                <GhostMark className="h-5 w-5" />
                Tell me what to order
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full text-base sm:w-auto" data-testid="cta-hero-table">
              <Link href="/table">
                <Users className="h-4 w-4" />
                Order for a group
              </Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Free forever for the first 5 picks a month. No card, no account.
          </p>
        </div>

        {/* Sample pick card */}
        <div className="mx-auto max-w-2xl px-4 pb-16">
          <Card className="overflow-hidden border-primary/30 shadow-[0_30px_80px_-30px_hsl(var(--primary)/0.35)]">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 font-medium text-primary-foreground">
                  Locals back this
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-muted-foreground">
                  Adventurous
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-muted-foreground">
                  Pizzeria Bianco · Phoenix, AZ
                </span>
              </div>
              <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
                Get the
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold leading-tight md:text-4xl">
                Wiseguy
              </p>
              <blockquote className="mt-5 border-l-4 border-primary pl-4 font-serif text-xl italic leading-snug md:text-2xl">
                "Smoked mozzarella and fennel sausage — the one Bianco's regulars
                send first-timers to for a reason."
              </blockquote>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="flex items-start gap-2 rounded-lg border border-border bg-card/60 p-3 text-xs">
                  <MessageSquareQuote className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                  <span className="text-muted-foreground">
                    Cited from r/Phoenix, AZ Central, Yelp top reviews
                  </span>
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-border bg-card/60 p-3 text-xs">
                  <ImageIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                  <span className="text-muted-foreground">
                    AI-rendered plate so you know what to expect
                  </span>
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-border bg-card/60 p-3 text-xs">
                  <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                  <span className="text-muted-foreground">
                    Insider tip: ask for the spicy honey on the side
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats strip */}
      {stats ? (
        <section
          className="border-y border-border/60 bg-background py-8"
          data-testid="landing-stats-strip"
        >
          <div className="mx-auto max-w-3xl px-4">
            {statsAreEmpty(stats) ? (
              <div className="text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                  Launching
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-foreground md:text-3xl">
                  {LAUNCH_DATE}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Be the first pick on the meter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                <StatCell label="picks made" value={stats.picksMade} />
                <StatCell
                  label="restaurants decoded"
                  value={stats.restaurantsDecoded}
                />
                <StatCell
                  label="tasting notes generated"
                  value={stats.tastingNotesGenerated}
                />
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* Three pillars / toolkit */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-primary">
            The toolkit
          </p>
          <h2 className="mt-3 text-center font-serif text-3xl font-semibold tracking-tight md:text-4xl">
            Three doorways into the same brain.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-balance text-center text-muted-foreground">
            One model trained to be your friend at the table. Three ways to ask.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <PillarCard
              icon={Sparkles}
              kicker="Order"
              title="The whole menu, one pick."
              body="Snap or paste a menu. Get one opinionated, cited dish — backed by real local intel."
              href="/order"
              cta="Tell me what to order"
              testId="pillar-order"
            />
            <PillarCard
              icon={BookOpen}
              kicker="Decode"
              title="One dish, demystified."
              body="Plain English, what it'll taste like, how to pronounce it, how to order it without flinching."
              href="/decode"
              cta="Decode a dish"
              testId="pillar-decode"
            />
            <PillarCard
              icon={Wine}
              kicker="Pair"
              title="Wine, cocktail, zero-proof."
              body="Type any dish — get three drink options, each with one sentence on why it works."
              href="/pair"
              cta="Pair a dish"
              testId="pillar-pair"
            />
          </div>
        </div>
      </section>

      {/* Why it's not a wrapper */}
      <section className="border-y border-border/60 bg-card/40 py-16">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-primary">
            Why it's different
          </p>
          <h2 className="mt-3 text-center font-serif text-3xl font-semibold tracking-tight md:text-4xl">
            Not another "ask the AI" toy.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-balance text-center text-muted-foreground">
            GhostMenu is grounded in real local intel, validated against the
            actual menu in front of you, and opinionated enough to make a call.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <FeatureRow
              icon={Search}
              title="Real local intel, cited"
              body="We pull live web search across Reddit, Yelp, food blogs, and local press for the actual restaurant — and refuse to guess if we can't find anything real. Every pick links the sources."
            />
            <FeatureRow
              icon={Camera}
              title="Snap the menu, no typing"
              body="Point your phone at any menu — chalkboard, paper, PDF on your friend's screen. Vision OCR pulls dishes, prices, even detects the restaurant."
            />
            <FeatureRow
              icon={ImageIcon}
              title="See the dish before you order"
              body="Every recommendation comes with a photoreal AI plate so you know what's actually coming. No more 'oh, that's what risotto looks like'."
            />
            <FeatureRow
              icon={Users}
              title="Table mode for groups"
              body="Add your friends with their moods and dietary notes. We call one dish per person plus a shared plate that ties the whole order together — without doubling up."
            />
            <FeatureRow
              icon={Utensils}
              title="Verbatim from the menu"
              body="The recommendation must match the menu, character for character. We block the model from inventing dishes that don't exist."
            />
            <FeatureRow
              icon={Zap}
              title="One pick. No paralysis."
              body="No top-5 lists, no hedging, no 'it depends'. We give you the order, like a friend who's been there ten times."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-primary">
            How it works
          </p>
          <h2 className="mt-3 text-center font-serif text-3xl font-semibold tracking-tight md:text-4xl">
            Three taps to dinner.
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            <Step
              n="1"
              title="Snap or paste the menu"
              body="Point your camera at the menu, or paste the text. We'll handle the rest."
            />
            <Step
              n="2"
              title="Pick a mood"
              body="Hungry, light, adventurous, comfort, healthy, indulgent. Add the restaurant if you want grounded, cited picks."
            />
            <Step
              n="3"
              title="Get the order"
              body="One dish, one tagline, one insider tip, one backup. With a photoreal plate so you know what's coming."
            />
          </ol>
        </div>
      </section>

      {/* Use cases */}
      <section className="border-y border-border/60 bg-card/40 py-16">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-primary">
            Built for the moment you're stuck
          </p>
          <h2 className="mt-3 text-center font-serif text-3xl font-semibold tracking-tight md:text-4xl">
            For everyone who's been the indecisive one.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <UseCase
              title="The first-timer"
              body="New restaurant, no idea what's good. Snap the menu, drop the restaurant name. Get the locals' move."
            />
            <UseCase
              title="The dinner with friends"
              body="Six people, six moods, one waiter staring at you. Open Table mode, get a coordinated order in 20 seconds."
            />
            <UseCase
              title="The travel night"
              body="Foreign menu, foreign city. Snap it. We translate, dig through local Reddit threads, and call the dish you came here for."
            />
            <UseCase
              title="The dietary tightrope"
              body="Vegetarian, no shellfish, gluten-free — drop the notes once and we'll never violate them, ever."
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4">
          <div className="text-center">
            <Quote className="mx-auto h-8 w-8 text-primary/60" />
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
              Notes from the build.
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Day one, not year three. These are honest, self-attributed
              quotes from the founder while building and dogfooding GhostMenu —
              not fabricated user reviews.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Testimonial
              quote="The first time the result card landed in under three seconds, I closed the laptop and walked outside. It just felt obvious."
              attribution="— the founder, day 1, after the first end-to-end pick"
            />
            <Testimonial
              quote="It picked the dish my dad's been ordering at our family spot for ten years. I never would've found it from the menu alone."
              attribution="— the founder, dogfooding on Pizzeria Bianco's menu"
            />
            <Testimonial
              quote="Table mode took longer to design than to build. The agent shipped six-diner orchestration in one session."
              attribution="— the founder, day 1, on the Table-mode prototype"
            />
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="border-t border-border/60 bg-gradient-to-b from-primary/5 to-background py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-primary">
            Pricing
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
            Free to start. Worth paying for.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Five picks a month, free, no signup. Go unlimited for the price of a
            side of fries.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" data-testid="cta-pricing">
              <Link href="/pricing">
                See plans
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/order">Try it free</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <GhostMark className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            What are you eating tonight?
          </h2>
          <p className="mt-4 text-balance text-muted-foreground">
            One menu, one mood, one confident answer. Try it on the next menu in
            front of you.
          </p>
          <Button asChild size="lg" className="mt-8" data-testid="cta-final">
            <Link href="/order">
              <GhostMark className="h-5 w-5" />
              Tell me what to order
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

    </div>
  );
}

function StatCell({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <p
        className="font-serif text-3xl font-semibold text-foreground md:text-4xl"
        data-testid={`landing-stat-${label.replace(/\s+/g, "-")}`}
      >
        {value > 0 ? value.toLocaleString() : "—"}
      </p>
      <p className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function PillarCard({
  icon: Icon,
  kicker,
  title,
  body,
  href,
  cta,
  testId,
}: {
  icon: React.ComponentType<{ className?: string }>;
  kicker: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  testId: string;
}) {
  return (
    <Link
      href={href}
      data-testid={testId}
      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {kicker}
        </p>
      </div>
      <h3 className="mt-4 font-serif text-xl font-semibold leading-snug">
        {title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
      <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
        {cta} <ArrowRight className="h-3.5 w-3.5" />
      </p>
    </Link>
  );
}

function Testimonial({
  quote,
  attribution,
}: {
  quote: string;
  attribution: string;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6">
      <Quote className="h-5 w-5 text-primary/50" />
      <blockquote className="mt-3 flex-1 font-serif text-lg italic leading-snug text-foreground">
        {quote}
      </blockquote>
      <p className="mt-4 text-xs text-muted-foreground">{attribution}</p>
    </div>
  );
}

function FeatureRow({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-serif text-lg font-semibold">{title}</h3>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="rounded-2xl border border-border bg-card p-6">
      <span className="font-serif text-5xl font-bold leading-none text-primary/30">
        {n}
      </span>
      <h3 className="mt-3 font-serif text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </li>
  );
}

function UseCase({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-5">
      <div className="flex items-start gap-2">
        <Check className="mt-1 h-4 w-4 flex-shrink-0 text-primary" />
        <div>
          <h3 className="font-serif text-lg font-semibold">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {body}
          </p>
        </div>
      </div>
    </div>
  );
}

