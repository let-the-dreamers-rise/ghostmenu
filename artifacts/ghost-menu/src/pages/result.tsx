import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import {
  AnalyzeMenuBodyMood,
  useGetMenuRecommendation,
  type AnalyzeMenuBody,
} from "@workspace/api-client-react";
import { saveDraft } from "@/lib/draft-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ExternalLink,
  Lightbulb,
  Share2,
} from "lucide-react";
import { LoadingState } from "@/components/loading-state";
import { SourceIcon, sourceLabel } from "@/components/source-icon";
import { confidenceLabel, moodEmoji, moodLabel } from "@/lib/format";

const CONFIDENCE_TONE: Record<string, string> = {
  certain: "bg-primary text-primary-foreground",
  strong: "bg-accent text-accent-foreground",
  good: "bg-secondary text-secondary-foreground",
};

export default function Result() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const id = params.id;
  const { data, isLoading, isError, error } = useGetMenuRecommendation(id);
  const [copied, setCopied] = useState(false);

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
    const lines = [
      `GhostMenu picked: ${data!.dishName}`,
      `"${data!.tagline}"`,
      data!.restaurantName ? `at ${data!.restaurantName}` : null,
      "",
      window.location.href,
    ].filter(Boolean);
    const text = lines.join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: "GhostMenu pick", text, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user cancelled or clipboard blocked */
    }
  }

  const tone = CONFIDENCE_TONE[data.confidenceLevel] ?? "bg-secondary";

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <div className="mb-6 flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/order">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>
        <Button onClick={onShare} variant="outline" size="sm" data-testid="button-share">
          {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
          {copied ? "Copied" : "Share"}
        </Button>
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
        </CardContent>
      </Card>

      {/* Backup */}
      <Card className="mt-4">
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
            // Seed the home form from the persisted recommendation so
            // "pick again" works even from a deep link or another device.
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
          Pick again for another mood
        </Button>
        <Button asChild className="flex-1">
          <Link href="/history">See recent picks</Link>
        </Button>
      </div>
    </div>
  );
}
