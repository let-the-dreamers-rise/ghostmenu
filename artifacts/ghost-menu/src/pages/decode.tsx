import { useState } from "react";
import { Link } from "wouter";
import { useDecodeDish, type DecodedDish } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Loader2,
  Share2,
  Sparkles,
  Volume2,
} from "lucide-react";
import { GhostMark } from "@/components/ghost-mark";
import { shareOrCopy } from "@/lib/share";

const EXAMPLES = [
  { dish: "uni crudo", cuisine: "Italian-Japanese coastal" },
  { dish: "tom yum goong", cuisine: "Thai" },
  { dish: "bone marrow with parsley salad", cuisine: "" },
  { dish: "labneh with za'atar", cuisine: "Levantine" },
];

const CONFIDENCE_TONE: Record<string, string> = {
  certain: "bg-primary text-primary-foreground",
  strong: "bg-accent text-accent-foreground",
  good: "bg-secondary text-secondary-foreground",
};

const CONFIDENCE_LABEL: Record<string, string> = {
  certain: "Certain",
  strong: "Pretty sure",
  good: "Best guess",
};

function extractError(err: unknown): string {
  if (err && typeof err === "object" && "data" in err) {
    const d = (err as { data?: { error?: unknown } }).data;
    if (d && typeof d.error === "string") return d.error;
  }
  if (err instanceof Error) return err.message;
  return "Couldn't decode that — try again.";
}

export default function Decode() {
  const [dish, setDish] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [result, setResult] = useState<DecodedDish | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const decode = useDecodeDish({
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
      setErrMsg("Type a dish or ingredient to decode.");
      return;
    }
    setErrMsg(null);
    decode.mutate({
      data: { dish: d, ...(cuisine.trim() ? { cuisineContext: cuisine.trim() } : {}) },
    });
  }

  function tryExample(ex: { dish: string; cuisine: string }) {
    setDish(ex.dish);
    setCuisine(ex.cuisine);
    setErrMsg(null);
    setResult(null);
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
          <BookOpen className="h-3.5 w-3.5 text-primary" />
          Decode
        </div>
        <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
          What is this dish, actually?
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-balance text-muted-foreground">
          Paste any dish or ingredient line you don't recognize. Get plain
          English, what it tastes like, how to say it, and how to order it
          without flinching.
        </p>
      </div>

      <Card className="mt-8">
        <CardContent className="p-5 md:p-6">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="decode-dish">The dish</Label>
              <Textarea
                id="decode-dish"
                value={dish}
                onChange={(e) => setDish(e.target.value)}
                placeholder='e.g. "uni crudo with bottarga, finger lime, sea salt"'
                autoComplete="off"
                maxLength={400}
                rows={3}
                className="mt-1.5"
                data-testid="decode-input-dish"
              />
            </div>
            <div>
              <Label htmlFor="decode-cuisine">
                Cuisine context{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Input
                id="decode-cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                placeholder="e.g. Sicilian, Sichuan, Levantine"
                autoComplete="off"
                maxLength={200}
                className="mt-1.5"
                data-testid="decode-input-cuisine"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={decode.isPending}
              data-testid="decode-submit"
            >
              {decode.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Decoding…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Decode it
                </>
              )}
            </Button>
          </form>

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Or try one
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.dish}
                  type="button"
                  onClick={() => tryExample(ex)}
                  disabled={decode.isPending}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:border-primary/40 disabled:opacity-50"
                  data-testid={`decode-example-${ex.dish.replace(/\s+/g, "-")}`}
                >
                  {ex.dish}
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
        <Card className="mt-6 border-primary/30" data-testid="decode-result">
          <CardContent className="p-6 md:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${
                  CONFIDENCE_TONE[result.confidence] ?? "bg-secondary"
                }`}
              >
                {CONFIDENCE_LABEL[result.confidence] ?? result.confidence}
              </span>
              {result.pronunciation ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-foreground">
                  <Volume2 className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono text-xs">
                    {result.pronunciation}
                  </span>
                </span>
              ) : null}
            </div>
            <h2
              className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
              data-testid="decode-result-dish"
            >
              {result.dish}
            </h2>
            <p
              className="mt-4 text-base leading-relaxed text-foreground/90"
              data-testid="decode-result-plain"
            >
              {result.plainEnglish}
            </p>

            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                What you'll taste
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {result.taste.map((t, i) => (
                  <span
                    key={`${t}-${i}`}
                    className="rounded-md border border-primary/30 bg-primary/5 px-2.5 py-1 font-serif text-sm italic text-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-accent/40 bg-accent/10 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                How to order it
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {result.howToOrder}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                data-testid="decode-share"
                onClick={async () => {
                  const out = await shareOrCopy({
                    title: `GhostMenu decoded: ${result.dish}`,
                    text: `${result.dish} — ${result.plainEnglish}`,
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
                {copied ? "Copied" : "Share"}
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href={`/pair?dish=${encodeURIComponent(result.dish)}`}>
                  Pair this with a drink
                </Link>
              </Button>
              <Button asChild className="flex-1">
                <Link href="/order">
                  <GhostMark className="h-4 w-4" />
                  Decode a whole menu
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
