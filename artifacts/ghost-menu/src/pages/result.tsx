import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  AnalyzeMenuBodyMood,
  getGetMenuFavoritesQueryKey,
  getGetMenuHistoryQueryKey,
  getGetMenuRecommendationQueryKey,
  useAnalyzeMenu,
  useGetMenuRecommendation,
  useUpdateMenuRecommendation,
  type AnalyzeMenuBody,
  type MenuRecommendation,
} from "@workspace/api-client-react";
import { saveDraft } from "@/lib/draft-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Check,
  ConciergeBell,
  ExternalLink,
  Lightbulb,
  Loader2,
  Share2,
  Wine,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LoadingState } from "@/components/loading-state";
import { SourceIcon, sourceLabel } from "@/components/source-icon";
import { ShowServerDialog } from "@/components/show-server-dialog";
import { confidenceLabel, moodEmoji, moodLabel } from "@/lib/format";

const CONFIDENCE_TONE: Record<string, string> = {
  certain: "bg-primary text-primary-foreground",
  strong: "bg-accent text-accent-foreground",
  good: "bg-secondary text-secondary-foreground",
};

const REFINEMENTS: { directive: string; label: string }[] = [
  { directive: "lighter — pick a less heavy dish", label: "Lighter" },
  { directive: "cheaper — pick a less expensive dish", label: "Cheaper" },
  {
    directive: "different protein from the previous pick",
    label: "Different protein",
  },
  { directive: "more adventurous — be bolder", label: "More adventurous" },
  { directive: "more indulgent — go richer", label: "More indulgent" },
  {
    directive: "vegetarian only — no meat or fish",
    label: "Vegetarian only",
  },
  { directive: "no spice — keep it mild", label: "No spice" },
];

function flagTone(flag: string): string {
  const f = flag.toLowerCase();
  if (
    f.includes("contains") ||
    f === "raw" ||
    f === "spicy" ||
    f === "rich"
  ) {
    return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  }
  if (f === "vegetarian" || f === "vegan" || f === "gluten-aware" || f === "light") {
    return "border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300";
  }
  return "border-border bg-card text-muted-foreground";
}

export default function Result() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const id = params.id;
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useGetMenuRecommendation(id);
  const [copied, setCopied] = useState(false);
  const [serverOpen, setServerOpen] = useState(false);
  const [refineErr, setRefineErr] = useState<string | null>(null);
  const [activeRefine, setActiveRefine] = useState<string | null>(null);

  const refine = useAnalyzeMenu({
    mutation: {
      onSuccess: (next) => {
        setActiveRefine(null);
        navigate(`/result/${next.id}`);
      },
      onError: (err: unknown) => {
        setActiveRefine(null);
        let msg = "Couldn't refine right now.";
        if (err && typeof err === "object" && "data" in err) {
          const d = (err as { data?: { error?: unknown } }).data;
          if (d && typeof d.error === "string") msg = d.error;
        } else if (err instanceof Error) {
          msg = err.message;
        }
        setRefineErr(msg);
      },
    },
  });

  const updateMutation = useUpdateMenuRecommendation({
    mutation: {
      onMutate: async (vars) => {
        const detailKey = getGetMenuRecommendationQueryKey(vars.id);
        await queryClient.cancelQueries({ queryKey: detailKey });
        const previous =
          queryClient.getQueryData<MenuRecommendation>(detailKey);
        if (previous) {
          queryClient.setQueryData<MenuRecommendation>(detailKey, {
            ...previous,
            favorited: vars.data.favorited,
          });
        }
        return { previous, detailKey };
      },
      onError: (_err, _vars, ctx) => {
        if (ctx?.previous) {
          queryClient.setQueryData(ctx.detailKey, ctx.previous);
        }
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: getGetMenuHistoryQueryKey() });
        queryClient.invalidateQueries({
          queryKey: getGetMenuFavoritesQueryKey(),
        });
      },
    },
  });

  useEffect(() => {
    if (!data) return;
    const ogImageUrl = `${window.location.origin}/api/menu/recommendations/${data.id}/og.png`;
    const pageUrl = window.location.href;
    const restaurantSuffix = data.restaurantName
      ? ` at ${data.restaurantName}${data.location ? `, ${data.location}` : ""}`
      : "";
    const title = `GhostMenu: get the ${data.dishName}${restaurantSuffix}`;
    const description = data.tagline
      ? `"${data.tagline}" — backed by real local intel.`
      : "The one dish to order, backed by real local intel.";

    const prevTitle = document.title;
    document.title = title;

    const tags: { selector: string; attrs: Record<string, string> }[] = [
      { selector: 'meta[name="description"]', attrs: { name: "description", content: description } },
      { selector: 'meta[property="og:type"]', attrs: { property: "og:type", content: "article" } },
      { selector: 'meta[property="og:title"]', attrs: { property: "og:title", content: title } },
      { selector: 'meta[property="og:description"]', attrs: { property: "og:description", content: description } },
      { selector: 'meta[property="og:image"]', attrs: { property: "og:image", content: ogImageUrl } },
      { selector: 'meta[property="og:image:width"]', attrs: { property: "og:image:width", content: "1200" } },
      { selector: 'meta[property="og:image:height"]', attrs: { property: "og:image:height", content: "630" } },
      { selector: 'meta[property="og:url"]', attrs: { property: "og:url", content: pageUrl } },
      { selector: 'meta[name="twitter:card"]', attrs: { name: "twitter:card", content: "summary_large_image" } },
      { selector: 'meta[name="twitter:title"]', attrs: { name: "twitter:title", content: title } },
      { selector: 'meta[name="twitter:description"]', attrs: { name: "twitter:description", content: description } },
      { selector: 'meta[name="twitter:image"]', attrs: { name: "twitter:image", content: ogImageUrl } },
    ];

    const previous = new Map<string, string | null>();
    for (const { selector, attrs } of tags) {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        for (const [k, v] of Object.entries(attrs)) {
          if (k !== "content") el.setAttribute(k, v);
        }
        document.head.appendChild(el);
        previous.set(selector, null);
      } else {
        previous.set(selector, el.getAttribute("content"));
      }
      el.setAttribute("content", attrs.content!);
    }

    return () => {
      document.title = prevTitle;
      for (const { selector } of tags) {
        const el = document.head.querySelector<HTMLMetaElement>(selector);
        if (!el) continue;
        const prev = previous.get(selector);
        if (prev === null) {
          el.remove();
        } else if (prev !== undefined) {
          el.setAttribute("content", prev);
        }
      }
    };
  }, [data]);

  if (isLoading) return <LoadingState />;

  if (isError || !data) {
    const msg = error instanceof Error ? error.message : "Couldn't load this pick.";
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{msg}</AlertDescription>
        </Alert>
        <div className="mt-6 flex gap-3">
          <Button asChild variant="outline">
            <Link href="/">Back to start</Link>
          </Button>
          <Button asChild>
            <Link href="/history">See history</Link>
          </Button>
        </div>
      </div>
    );
  }

  async function onShare() {
    // Server-rendered share landing page — crawlers (Twitter/iMessage/Slack)
    // get personalized OG meta tags directly from the server response, then
    // humans get redirected to /result/:id by meta-refresh + JS replace.
    const shareUrl = `${window.location.origin}/api/share/${data!.id}`;
    const lines = [
      `GhostMenu picked: ${data!.dishName}`,
      `"${data!.tagline}"`,
      data!.restaurantName ? `at ${data!.restaurantName}` : null,
      "",
      shareUrl,
    ].filter(Boolean);
    const text = lines.join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: "GhostMenu pick", text, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user cancelled or clipboard blocked */
    }
  }

  function onRefine(directive: string, label: string) {
    if (!data) return;
    setRefineErr(null);
    setActiveRefine(label);
    const moodValues = Object.values(AnalyzeMenuBodyMood) as string[];
    const seedMood = moodValues.includes(data.mood)
      ? (data.mood as AnalyzeMenuBody["mood"])
      : AnalyzeMenuBodyMood.hungry;
    const body: AnalyzeMenuBody = {
      menuText: data.menuText ?? "",
      mood: seedMood,
      refineFromId: data.id,
      refineDirective: directive,
      ...(data.restaurantName ? { restaurantName: data.restaurantName } : {}),
      ...(data.location ? { location: data.location } : {}),
      ...(data.cuisineContext ? { cuisineContext: data.cuisineContext } : {}),
      ...(data.dietaryNotes ? { dietaryNotes: data.dietaryNotes } : {}),
    };
    refine.mutate({ data: body });
  }

  const tone = CONFIDENCE_TONE[data.confidenceLevel] ?? "bg-secondary";
  const tasting = data.whatYoullTaste ?? [];
  const flags = data.flags ?? [];
  const isRefining = refine.isPending;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <div className="mb-6 flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/order">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Button
            onClick={() =>
              updateMutation.mutate({
                id,
                data: { favorited: !data.favorited },
              })
            }
            variant={data.favorited ? "default" : "outline"}
            size="sm"
            disabled={updateMutation.isPending}
            data-testid="button-favorite"
            aria-pressed={data.favorited}
          >
            <Bookmark
              className={cn(
                "h-4 w-4",
                data.favorited && "fill-current",
              )}
            />
            {data.favorited ? "Saved" : "Save"}
          </Button>
          <Button onClick={onShare} variant="outline" size="sm" data-testid="button-share">
            {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            {copied ? "Copied" : "Share"}
          </Button>
        </div>
      </div>

      {/* Hero */}
      <Card className="overflow-hidden">
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${tone}`}>
              {confidenceLabel(data.confidenceLevel)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-muted-foreground">
              {moodEmoji(data.mood)} {moodLabel(data.mood)}
            </span>
            {data.priceEstimate ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-medium text-foreground">
                {data.priceEstimate}
              </span>
            ) : null}
            {data.restaurantName ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-muted-foreground">
                {data.restaurantName}
                {data.location ? ` · ${data.location}` : ""}
              </span>
            ) : null}
          </div>

          <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
            Get the
          </p>
          <h1
            className="mt-1 font-serif text-4xl font-semibold leading-tight tracking-tight md:text-5xl"
            data-testid="result-dish-name"
          >
            {data.dishName}
          </h1>

          {flags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5" data-testid="result-flags">
              {flags.map((f) => (
                <span
                  key={f}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide",
                    flagTone(f),
                  )}
                >
                  {f}
                </span>
              ))}
            </div>
          ) : null}

          {data.dishImageDataUrl ? (
            <figure className="mt-6 overflow-hidden rounded-2xl border border-border bg-muted">
              <img
                src={data.dishImageDataUrl}
                alt={`AI-rendered impression of ${data.dishName}`}
                className="aspect-square w-full object-cover"
                data-testid="result-dish-image"
              />
              <figcaption className="px-3 py-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                AI-rendered impression — not the actual plate
              </figcaption>
            </figure>
          ) : null}

          <blockquote className="mt-6 border-l-4 border-primary pl-4 font-serif text-2xl italic leading-snug text-foreground md:text-3xl">
            "{data.tagline}"
          </blockquote>

          <p className="mt-5 text-base leading-relaxed text-foreground/90">
            {data.explanation}
          </p>

          {tasting.length > 0 ? (
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                What you'll taste
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {tasting.map((t, i) => (
                  <span
                    key={`${t}-${i}`}
                    className="rounded-md border border-primary/30 bg-primary/5 px-2.5 py-1 font-serif text-sm italic text-foreground"
                    data-testid={`tasting-${i}`}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 rounded-xl border border-accent/40 bg-accent/10 p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Insider tip
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {data.insiderTip}
                </p>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="default"
            className="mt-5 w-full"
            size="lg"
            onClick={() => setServerOpen(true)}
            data-testid="button-show-server"
          >
            <ConciergeBell className="h-4 w-4" />
            Show this to your server
          </Button>
        </CardContent>
      </Card>

      {/* Pairing */}
      {data.pairing ? (
        <Card className="mt-4 border-primary/20" data-testid="result-pairing">
          <CardContent className="flex items-start gap-3 p-5">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Wine className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Pair it with
              </p>
              <p className="mt-0.5 font-serif text-xl font-semibold text-foreground">
                {data.pairing.name}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {data.pairing.note}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Backup + Skip */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-start gap-3 p-5">
            <Badge variant="secondary" className="mt-0.5 shrink-0">
              Backup
            </Badge>
            <div>
              <p className="font-medium text-foreground" data-testid="result-alternative">
                {data.alternativedish}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                If the first pick isn't speaking to you.
              </p>
            </div>
          </CardContent>
        </Card>
        {data.whoShouldSkip ? (
          <Card>
            <CardContent className="flex items-start gap-3 p-5">
              <Badge variant="outline" className="mt-0.5 shrink-0 border-amber-500/40 text-amber-700 dark:text-amber-300">
                Skip if
              </Badge>
              <div>
                <p className="text-sm leading-relaxed text-foreground" data-testid="result-skip">
                  {data.whoShouldSkip}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Refinement */}
      <section className="mt-8" data-testid="refinement-section">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-serif text-xl font-semibold">
            Not feeling it? Refine.
          </h2>
          {isRefining ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Re-picking…
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {REFINEMENTS.map((r) => {
            const active = activeRefine === r.label;
            return (
              <button
                key={r.label}
                type="button"
                disabled={isRefining}
                onClick={() => onRefine(r.directive, r.label)}
                data-testid={`refine-${r.label.toLowerCase().replace(/\s+/g, "-")}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-all",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:border-primary/40",
                  isRefining && !active && "opacity-50",
                )}
              >
                {active ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                {r.label}
              </button>
            );
          })}
        </div>
        {refineErr ? (
          <Alert variant="destructive" className="mt-3">
            <AlertDescription>{refineErr}</AlertDescription>
          </Alert>
        ) : null}
      </section>

      {/* Locals say */}
      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-serif text-xl font-semibold">What locals say</h2>
          {data.localSources.length > 0 ? (
            <span className="text-xs text-muted-foreground">
              {data.localSources.length} source{data.localSources.length === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>

        {data.localSources.length === 0 ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">
              {data.restaurantName
                ? "Couldn't find specific local mentions for this one — picked based on the menu and your mood instead. No fake quotes."
                : "Add a restaurant name next time and we'll pull in real local intel from Reddit, Yelp, and local food writers."}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {data.localSources.map((src, i) => (
              <a
                key={`${src.sourceUrl}-${i}`}
                href={src.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                data-testid={`local-source-${i}`}
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <SourceIcon source={src.source} className="h-3.5 w-3.5" />
                  <span className="font-medium">{sourceLabel(src.source)}</span>
                  <span>·</span>
                  <span className="truncate">{src.sourceTitle}</span>
                  <ExternalLink className="ml-auto h-3.5 w-3.5 flex-shrink-0" />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  "{src.quote}"
                </p>
              </a>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => {
            const moodValues = Object.values(AnalyzeMenuBodyMood) as string[];
            const seedMood = moodValues.includes(data.mood)
              ? (data.mood as AnalyzeMenuBody["mood"])
              : AnalyzeMenuBodyMood.hungry;
            const seed: AnalyzeMenuBody = {
              menuText: data.menuText ?? "",
              mood: seedMood,
              ...(data.restaurantName ? { restaurantName: data.restaurantName } : {}),
              ...(data.location ? { location: data.location } : {}),
              ...(data.cuisineContext ? { cuisineContext: data.cuisineContext } : {}),
              ...(data.dietaryNotes ? { dietaryNotes: data.dietaryNotes } : {}),
            };
            saveDraft(seed);
            navigate("/order");
          }}
          data-testid="button-pick-again"
        >
          Edit menu and re-pick
        </Button>
        <Button asChild className="flex-1">
          <Link href="/history">See recent picks</Link>
        </Button>
      </div>

      <ShowServerDialog
        open={serverOpen}
        onOpenChange={setServerOpen}
        dishName={data.dishName}
        insiderTip={data.insiderTip}
        pairingName={data.pairing?.name}
        restaurantName={data.restaurantName}
      />
    </div>
  );
}
