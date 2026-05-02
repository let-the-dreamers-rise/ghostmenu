import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Sparkles, Store, Utensils } from "lucide-react";
import { SiteFooter } from "./landing";

interface Plan {
  name: string;
  price: string;
  period?: string;
  pitch: string;
  features: string[];
  cta: string;
  href: string;
  highlight?: boolean;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PLANS: Plan[] = [
  {
    name: "Taste",
    price: "Free",
    pitch: "For the occasional menu standoff.",
    features: [
      "5 picks a month",
      "Mood + dietary picks",
      "AI-rendered dish photos",
      "History of your last picks",
    ],
    cta: "Start ordering",
    href: "/order",
    icon: Sparkles,
  },
  {
    name: "Table",
    price: "$4.99",
    period: "/month",
    pitch: "Eat out twice a week? This is you.",
    features: [
      "Unlimited picks",
      "Snap-the-menu photo OCR",
      "Group / Table mode for up to 8 diners",
      "Restaurant grounding with cited local intel",
      "Saved favorite picks across devices",
      "Priority queue when traffic spikes",
    ],
    cta: "Go unlimited",
    href: "/order",
    highlight: true,
    badge: "Most popular",
    icon: Utensils,
  },
  {
    name: "House",
    price: "$49",
    period: "/month",
    pitch: "For restaurants. Own how you're recommended.",
    features: [
      "Claim your restaurant page",
      "Highlight signature dishes the AI prefers",
      "Weekly analytics on what gets recommended",
      "Verified-by-chef badge on picks",
      "Dietary + allergen overrides per dish",
      "Direct booking + delivery affiliate links",
    ],
    cta: "Talk to us",
    href: "mailto:hello@ghostmenu.app?subject=House plan",
    icon: Store,
  },
];

export default function Pricing() {
  return (
    <div>
      <section className="mx-auto max-w-3xl px-4 pb-12 pt-12 text-center md:pt-16">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">Pricing</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight md:text-5xl">
          Cheaper than the dish you almost ordered by mistake.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-balance text-muted-foreground">
          Free for casual nights out. Pay when you eat out enough that bad picks
          actually cost you.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16">
        <div className="grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            return (
              <Card
                key={plan.name}
                className={
                  plan.highlight
                    ? "relative overflow-hidden border-primary/60 shadow-[0_25px_60px_-25px_hsl(var(--primary)/0.4)]"
                    : "relative overflow-hidden"
                }
                data-testid={`plan-${plan.name.toLowerCase()}`}
              >
                {plan.badge ? (
                  <span className="absolute right-4 top-4 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                    {plan.badge}
                  </span>
                ) : null}
                <CardContent className="flex h-full flex-col p-6 md:p-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="font-serif text-2xl font-semibold">
                      {plan.name}
                    </h2>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {plan.pitch}
                  </p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="font-serif text-5xl font-semibold">
                      {plan.price}
                    </span>
                    {plan.period ? (
                      <span className="text-sm text-muted-foreground">
                        {plan.period}
                      </span>
                    ) : null}
                  </div>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex-1" />
                  <Button
                    asChild
                    className="mt-7 w-full"
                    variant={plan.highlight ? "default" : "outline"}
                    size="lg"
                    data-testid={`plan-cta-${plan.name.toLowerCase()}`}
                  >
                    {plan.href.startsWith("mailto:") ? (
                      <a href={plan.href}>{plan.cta}</a>
                    ) : (
                      <Link href={plan.href}>{plan.cta}</Link>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How we make money */}
      <section className="border-t border-border/60 bg-card/40 py-16">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-xs uppercase tracking-[0.2em] text-primary">
            The business
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
            How GhostMenu makes money.
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Three revenue streams that compound. None of them require selling
            your data — and none of them bias the recommendation.
          </p>

          <div className="mt-8 space-y-4">
            <RevenueRow
              tag="01 — Consumer subscriptions"
              title="Table at $4.99 / month"
              body="The price of a side. People who eat out 2+ times a week pay for unlimited picks, snap-the-menu OCR, group mode, and grounded local intel. Target conversion: 4–6% of monthly active users — in line with consumer prosumer apps like Bear or Things."
            />
            <RevenueRow
              tag="02 — Restaurant subscriptions"
              title="House at $49 / month per restaurant"
              body="Restaurants claim their listing, highlight their signature dish, get weekly analytics on what GhostMenu recommends to their guests, and earn a verified-by-chef badge. Critically: they cannot pay to change a recommendation — only enrich it with structured truth (allergens, prep notes, the actual best dish in the chef's words). Trust is the moat."
            />
            <RevenueRow
              tag="03 — Reservation & delivery affiliate"
              title="Pennies per pick, multiplied"
              body="Every pick that turns into a reservation (OpenTable, Resy) or a delivery (DoorDash, UberEats) earns an affiliate fee. We only show booking / delivery buttons when the action is genuinely useful — and we surface them after the recommendation, never as a reason for it."
            />
          </div>

          <div className="mt-10 rounded-2xl border border-primary/30 bg-primary/5 p-5 text-sm leading-relaxed">
            <p className="font-medium text-foreground">
              The promise we won't break:
            </p>
            <p className="mt-1 text-muted-foreground">
              No restaurant can pay GhostMenu to be recommended. The pick is the
              product. The minute the pick stops being honest, the product is
              dead.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="font-serif text-3xl font-semibold tracking-tight md:text-4xl">
            Try it before you pay.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Five picks a month, free, no signup. If we're not worth the price of
            a side of fries by pick six, we don't deserve it.
          </p>
          <Button asChild size="lg" className="mt-7">
            <Link href="/order">Start with a free pick</Link>
          </Button>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function RevenueRow({
  tag,
  title,
  body,
}: {
  tag: string;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-5 md:p-6">
      <p className="text-xs uppercase tracking-[0.18em] text-primary">{tag}</p>
      <h3 className="mt-2 font-serif text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
