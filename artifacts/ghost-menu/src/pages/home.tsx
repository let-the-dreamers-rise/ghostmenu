import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  useAnalyzeMenu,
  useOcrMenu,
  AnalyzeMenuBodyMood,
  type AnalyzeMenuBody,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GhostMark } from "@/components/ghost-mark";
import { LoadingState } from "@/components/loading-state";
import { moodEmoji, moodLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { loadDraft, saveDraft } from "@/lib/draft-store";
import { SAMPLE_MENUS } from "@/lib/sample-menu";
import { ArrowRight, Camera, Loader2, Sparkles, Users, Wand2 } from "lucide-react";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.onload = () => {
      const r = reader.result;
      if (typeof r !== "string") {
        reject(new Error("Couldn't read that file."));
        return;
      }
      resolve(r);
    };
    reader.readAsDataURL(file);
  });
}

function extractServerError(err: unknown): string {
  let message = "Something went wrong.";
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data?: unknown }).data;
    if (data && typeof data === "object" && "error" in data) {
      const e = (data as { error?: unknown }).error;
      if (typeof e === "string" && e.trim()) message = e;
    }
  }
  if (message === "Something went wrong." && err instanceof Error) {
    message = err.message;
  }
  return message;
}

const MOOD_OPTIONS = [
  AnalyzeMenuBodyMood.hungry,
  AnalyzeMenuBodyMood.light,
  AnalyzeMenuBodyMood.adventurous,
  AnalyzeMenuBodyMood.comfort,
  AnalyzeMenuBodyMood.healthy,
  AnalyzeMenuBodyMood.indulgent,
] as const;

export default function Home() {
  const [, navigate] = useLocation();
  const [menuText, setMenuText] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [location, setLocation] = useState("");
  const [cuisineContext, setCuisineContext] = useState("");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [mood, setMood] = useState<(typeof MOOD_OPTIONS)[number]>(
    AnalyzeMenuBodyMood.hungry,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyze = useAnalyzeMenu({
    mutation: {
      onError: (err: unknown) => setErrorMsg(extractServerError(err)),
      onSuccess: (data) => {
        navigate(`/result/${data.id}`);
      },
    },
  });

  const ocr = useOcrMenu({
    mutation: {
      onError: (err: unknown) => setErrorMsg(extractServerError(err)),
      onSuccess: (data) => {
        setMenuText(data.menuText);
        if (data.detectedRestaurantName && !restaurantName.trim()) {
          setRestaurantName(data.detectedRestaurantName);
        }
        if (data.detectedCuisine && !cuisineContext.trim()) {
          setCuisineContext(data.detectedCuisine);
        }
      },
    },
  });

  async function onPhotoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrorMsg(null);
    if (!/^image\//.test(file.type)) {
      setErrorMsg("Pick an image file.");
      return;
    }
    if (file.size > 9 * 1024 * 1024) {
      setErrorMsg("That photo is too big. Try one under 9MB.");
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      ocr.mutate({ data: { imageDataUrl: dataUrl } });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Couldn't read that file.");
    }
  }

  // Pre-fill from draft (e.g. "Pick again for another mood")
  useEffect(() => {
    const draft = loadDraft();
    if (!draft) return;
    if (draft.menuText) setMenuText(draft.menuText);
    if (draft.restaurantName) setRestaurantName(draft.restaurantName);
    if (draft.location) setLocation(draft.location);
    if (draft.cuisineContext) setCuisineContext(draft.cuisineContext);
    if (draft.dietaryNotes) setDietaryNotes(draft.dietaryNotes);
    if (
      draft.mood &&
      (MOOD_OPTIONS as readonly string[]).includes(draft.mood)
    ) {
      setMood(draft.mood as (typeof MOOD_OPTIONS)[number]);
    }
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (menuText.trim().length < 20) {
      setErrorMsg(
        "Paste a bit more of the menu — we need real dishes to pick from.",
      );
      return;
    }
    const body: AnalyzeMenuBody = {
      menuText: menuText.trim(),
      mood,
      ...(restaurantName.trim()
        ? { restaurantName: restaurantName.trim() }
        : {}),
      ...(location.trim() ? { location: location.trim() } : {}),
      ...(cuisineContext.trim()
        ? { cuisineContext: cuisineContext.trim() }
        : {}),
      ...(dietaryNotes.trim() ? { dietaryNotes: dietaryNotes.trim() } : {}),
    };
    saveDraft(body);
    analyze.mutate({ data: body });
  }

  if (analyze.isPending) {
    return <LoadingState />;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-8 md:pt-12">
      <section className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Locals know. Now you do too.
        </div>
        <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight md:text-5xl">
          Tell me what to <span className="text-primary">order</span>.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-balance text-base text-muted-foreground">
          Paste any menu. We'll dig through Reddit, Yelp, and local food
          writers, then tell you the one dish to get — like a confident friend
          would.
        </p>
      </section>

      {menuText.trim().length === 0 ? (
        <div
          className="mb-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4"
          data-testid="sample-menu-prompt"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            First time? Try a sample menu
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            See exactly how a confident pick looks before you bother typing anything.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLE_MENUS.map((s) => (
              <button
                key={s.label}
                type="button"
                data-testid={`sample-${s.label.split(" ")[0]?.toLowerCase()}`}
                onClick={() => {
                  setMenuText(s.body.menuText);
                  setMood(s.body.mood as (typeof MOOD_OPTIONS)[number]);
                  if (s.body.restaurantName) setRestaurantName(s.body.restaurantName);
                  if (s.body.location) setLocation(s.body.location);
                  if (s.body.cuisineContext) setCuisineContext(s.body.cuisineContext);
                  if (s.body.dietaryNotes) setDietaryNotes(s.body.dietaryNotes);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Wand2 className="h-3.5 w-3.5" />
                {s.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <CardContent className="p-5 md:p-6">
          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="menuText" className="text-sm font-medium">
                  The menu
                </Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={onPhotoSelected}
                  data-testid="input-menu-photo"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={ocr.isPending}
                  data-testid="button-snap-photo"
                  className="gap-1.5"
                >
                  {ocr.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                  {ocr.isPending ? "Reading photo…" : "Snap a photo"}
                </Button>
              </div>
              <Textarea
                id="menuText"
                placeholder="Paste the full menu text here, or snap a photo of the menu above…"
                value={menuText}
                onChange={(e) => setMenuText(e.target.value)}
                className="mt-1.5 min-h-[180px] resize-y font-mono text-sm leading-relaxed"
                data-testid="input-menu-text"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="restaurant" className="text-sm font-medium">
                  Restaurant <span className="text-muted-foreground font-normal">(optional, unlocks local intel)</span>
                </Label>
                <Input
                  id="restaurant"
                  placeholder="e.g. Pizzeria Bianco"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  className="mt-1.5"
                  data-testid="input-restaurant"
                />
              </div>
              <div>
                <Label htmlFor="location" className="text-sm font-medium">
                  City / neighborhood <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Input
                  id="location"
                  placeholder="e.g. Phoenix, AZ"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1.5"
                  data-testid="input-location"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cuisine" className="text-sm font-medium">
                  Cuisine <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Input
                  id="cuisine"
                  placeholder="e.g. Neapolitan pizza"
                  value={cuisineContext}
                  onChange={(e) => setCuisineContext(e.target.value)}
                  className="mt-1.5"
                  data-testid="input-cuisine"
                />
              </div>
              <div>
                <Label htmlFor="dietary" className="text-sm font-medium">
                  Dietary notes <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Input
                  id="dietary"
                  placeholder="e.g. vegetarian, no shellfish"
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  className="mt-1.5"
                  data-testid="input-dietary"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">What's the mood?</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((m) => {
                  const active = mood === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMood(m)}
                      data-testid={`mood-${m}`}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-all",
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-background text-foreground hover:border-primary/40",
                      )}
                    >
                      <span aria-hidden>{moodEmoji(m)}</span>
                      {moodLabel(m)}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg ? (
              <Alert variant="destructive">
                <AlertDescription data-testid="form-error">
                  {errorMsg}
                </AlertDescription>
              </Alert>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className="w-full text-base font-medium"
              disabled={analyze.isPending}
              data-testid="button-submit"
            >
              <GhostMark className="h-5 w-5" />
              Tell me what to order
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Real restaurants get real local intel. No restaurant name? You'll still
        get a confident pick — just based on the menu and your mood.
      </p>

      <div className="mt-8">
        <Link
          href="/table"
          className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
          data-testid="link-table-mode"
        >
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Users className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">Eating with people?</p>
            <p className="text-sm text-muted-foreground">
              Open Table mode — one coordinated order for the whole group.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>
      </div>
    </div>
  );
}
