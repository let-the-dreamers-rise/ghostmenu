import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import {
  useGetMenuFavorites,
  useGetMenuHistory,
  usePairDish,
  type DishPairings,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Coffee,
  GlassWater,
  Loader2,
  Share2,
  Sparkles,
  Wine,
} from "lucide-react";
import { GhostMark } from "@/components/ghost-mark";
import { shareOrCopy } from "@/lib/share";

const EXAMPLES = [
  "Spicy Sichuan dan dan noodles",
  "Wood-fired margherita pizza",
  "Tuna tartare with avocado",
  "Brisket tacos with salsa verde",
];

function extractError(err: unknown): string {
  if (err && typeof err === "object" && "data" in err) {
    const d = (err as { data?: { error?: unknown } }).data;
    if (d && typeof d.error === "string") return d.error;
  }
  if (err instanceof Error) return err.message;
  return "Couldn't pair that — try again.";
}

export default function Pair() {
  const search = useSearch();
  const [dish, setDish] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<DishPairings | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const favorites = useGetMenuFavorites();
  const history = useGetMenuHistory();
  const savedPicks = (() => {
    const fav = favorites.data ?? [];
    const hist = history.data ?? [];
    const seen = new Set<string>();
    const merged: { id: string; dishName: string; restaurantName?: string }[] =
      [];
    for (const p of [...fav, ...hist]) {
      const key = p.dishName.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({
        id: p.id,
        dishName: p.dishName,
        ...(p.restaurantName ? { restaurantName: p.restaurantName } : {}),
      });
      if (merged.length >= 6) break;
    }
    return merged;
  })();

  useEffect(() => {
    const params = new URLSearchParams(search);
    const seedDish = params.get("dish");
    if (seedDish) setDish(seedDish);
  }, [search]);

  const pair = usePairDish({
    mutation: {
      onSuccess: (data) => {
        setResult(data);
        setErrMsg(null);
      },
      onError: (err) => {
        setResult(null);
        setErrMsg(extractError(err));
      },
    },
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const d = dish.trim();
    if (d.length < 2) {
      setErrMsg("Type a dish to pair.");
      return;
    }
    setErrMsg(null);
    pair.mutate({
      data: { dish: d, ...(notes.trim() ? { notes: notes.trim() } : {}) },
    });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-4">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </Button>

      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground">
          <Wine className="h-3.5 w-3.5 text-primary" />
          Pair
        </div>
        <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
          What goes with this?
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-balance text-muted-foreground">
          Type any dish. Get one wine, one cocktail, and one zero-proof option —
          each with a single sentence on why it works.
        </p>
      </div>

      <Card className="mt-8">
        <CardContent className="p-5 md:p-6">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="pair-dish">The dish</Label>
              <Textarea
                id="pair-dish"
                value={dish}
                onChange={(e) => setDish(e.target.value)}
                placeholder='e.g. "Wood-fired margherita pizza with hot honey and basil"'
                autoComplete="off"
                maxLength={400}
                rows={3}
                className="mt-1.5"
                data-testid="pair-input-dish"
              />
            </div>
            <div>
              <Label htmlFor="pair-notes">
                Notes{" "}
                <span className="font-normal text-muted-foreground">
                  (optional — heat level, dietary, occasion)
                </span>
              </Label>
              <Textarea
                id="pair-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. very spicy, no whiskey, weekday lunch"
                autoComplete="off"
                maxLength={200}
                rows={2}
                className="mt-1.5"
                data-testid="pair-input-notes"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={pair.isPending}
              data-testid="pair-submit"
            >
              {pair.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Pairing…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Pair it
                </>
              )}
            </Button>
          </form>

          {savedPicks.length > 0 ? (
            <div className="mt-5 border-t border-border pt-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                <Bookmark className="h-3 w-3" />
                Or pick one you've saved
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {savedPicks.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`pair-saved-${p.id}`}
                    onClick={() => {
                      setDish(p.dishName);
                      setNotes(p.restaurantName ? `at ${p.restaurantName}` : "");
                      setResult(null);
                      setErrMsg(null);
                    }}
                    disabled={pair.isPending}
                    className="rounded-full border border-primary/40 bg-primary/5 px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-primary/10 disabled:opacity-50"
                  >
                    {p.dishName}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Or try one
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setDish(ex);
                    setNotes("");
                    setResult(null);
                    setErrMsg(null);
                  }}
                  disabled={pair.isPending}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:border-primary/40 disabled:opacity-50"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {errMsg ? (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{errMsg}</AlertDescription>
        </Alert>
      ) : null}

      {result ? (
        <div className="mt-6 space-y-3" data-testid="pair-result">
          <h2 className="font-serif text-xl font-semibold">
            Three for{" "}
            <span className="italic text-primary">"{result.dish}"</span>
          </h2>
          <PairCard
            icon={Wine}
            kind="Wine"
            name={result.wine.name}
            note={result.wine.note}
            testId="pair-wine"
          />
          <PairCard
            icon={GlassWater}
            kind="Cocktail"
            name={result.cocktail.name}
            note={result.cocktail.note}
            testId="pair-cocktail"
          />
          <PairCard
            icon={Coffee}
            kind="Zero-proof"
            name={result.nonAlcoholic.name}
            note={result.nonAlcoholic.note}
            testId="pair-nonalcoholic"
          />
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              data-testid="pair-share"
              onClick={async () => {
                const out = await shareOrCopy({
                  title: `GhostMenu pairings: ${result.dish}`,
                  text: [
                    `Pairings for ${result.dish}:`,
                    `Wine — ${result.wine.name}: ${result.wine.note}`,
                    `Cocktail — ${result.cocktail.name}: ${result.cocktail.note}`,
                    `Zero-proof — ${result.nonAlcoholic.name}: ${result.nonAlcoholic.note}`,
                  ].join("\n"),
                });
                if (out !== "failed") {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1800);
                }
              }}
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}
              {copied ? "Copied" : "Share these pairings"}
            </Button>
            <Button asChild size="lg" className="flex-1">
              <Link href="/order">
                <GhostMark className="h-4 w-4" />
                Get a full menu pick
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PairCard({
  icon: Icon,
  kind,
  name,
  note,
  testId,
}: {
  icon: React.ComponentType<{ className?: string }>;
  kind: string;
  name: string;
  note: string;
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      <CardContent className="flex items-start gap-3 p-5">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {kind}
          </p>
          <p className="mt-0.5 font-serif text-xl font-semibold text-foreground">
            {name}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {note}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
