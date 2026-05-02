import { useRef, useState } from "react";
import { Link } from "wouter";
import {
  AnalyzeMenuBodyMood,
  useAnalyzeTable,
  useOcrMenu,
  type AnalyzeTableBody,
  type TableOrder,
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
import {
  ArrowLeft,
  Camera,
  Loader2,
  Plus,
  Share2,
  Trash2,
  Users,
} from "lucide-react";

const MOODS = [
  AnalyzeMenuBodyMood.hungry,
  AnalyzeMenuBodyMood.light,
  AnalyzeMenuBodyMood.adventurous,
  AnalyzeMenuBodyMood.comfort,
  AnalyzeMenuBodyMood.healthy,
  AnalyzeMenuBodyMood.indulgent,
] as const;

type Mood = (typeof MOODS)[number];

interface DinerForm {
  name: string;
  mood: Mood;
  dietaryNotes: string;
}

function makeDiner(name = ""): DinerForm {
  return { name, mood: AnalyzeMenuBodyMood.hungry, dietaryNotes: "" };
}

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

export default function Table() {
  const [menuText, setMenuText] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [cuisineContext, setCuisineContext] = useState("");
  const [diners, setDiners] = useState<DinerForm[]>([
    makeDiner("Me"),
    makeDiner("Friend"),
  ]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [order, setOrder] = useState<TableOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ocr = useOcrMenu({
    mutation: {
      onError: (err) => setErrorMsg(extractServerError(err)),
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

  const analyze = useAnalyzeTable({
    mutation: {
      onError: (err) => setErrorMsg(extractServerError(err)),
      onSuccess: (data) => setOrder(data),
    },
  });

  function updateDiner(i: number, patch: Partial<DinerForm>) {
    setDiners((prev) =>
      prev.map((d, idx) => (idx === i ? { ...d, ...patch } : d)),
    );
  }
  function addDiner() {
    setDiners((prev) =>
      prev.length >= 8 ? prev : [...prev, makeDiner(`Diner ${prev.length + 1}`)],
    );
  }
  function removeDiner(i: number) {
    setDiners((prev) => (prev.length <= 2 ? prev : prev.filter((_, idx) => idx !== i)));
  }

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

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setOrder(null);
    if (menuText.trim().length < 20) {
      setErrorMsg("Paste a bit more of the menu — we need real dishes to pick from.");
      return;
    }
    const body: AnalyzeTableBody = {
      menuText: menuText.trim(),
      diners: diners.map((d) => ({
        ...(d.name.trim() ? { name: d.name.trim() } : {}),
        mood: d.mood,
        ...(d.dietaryNotes.trim() ? { dietaryNotes: d.dietaryNotes.trim() } : {}),
      })),
      ...(restaurantName.trim() ? { restaurantName: restaurantName.trim() } : {}),
      ...(cuisineContext.trim() ? { cuisineContext: cuisineContext.trim() } : {}),
    };
    analyze.mutate({ data: body });
  }

  async function onShare() {
    if (!order) return;
    const lines = [
      "GhostMenu picked our table:",
      ...order.picks.map((p) => `· ${p.forDiner} (${p.mood}) → ${p.dishName}`),
      `+ shared: ${order.sharedDish}`,
    ];
    const text = lines.join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: "Our table order", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* cancelled */
    }
  }

  if (analyze.isPending) {
    return (
      <LoadingState
        stages={[
          "Reading the menu…",
          "Reading the room…",
          "Balancing the table…",
          "Calling the order…",
        ]}
        subline="Picking dishes that share well and don't overlap."
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/order">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </Button>

      <section className="mt-4 mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5 text-primary" />
          Table mode
        </div>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          Order for the <span className="text-primary">whole table</span>.
        </h1>
        <p className="mt-2 text-balance text-base text-muted-foreground">
          Tell us who's eating and how they feel. We'll call one dish per person
          plus a shared plate that ties it all together.
        </p>
      </section>

      {order ? (
        <TableResultView
          order={order}
          onShare={onShare}
          copied={copied}
          onReset={() => {
            setOrder(null);
            setErrorMsg(null);
          }}
        />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-5 md:p-6">
            <form onSubmit={onSubmit} className="space-y-6">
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
                    data-testid="input-table-menu-photo"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={ocr.isPending}
                    className="gap-1.5"
                    data-testid="button-table-snap-photo"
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
                  placeholder="Paste the menu, or snap a photo above…"
                  value={menuText}
                  onChange={(e) => setMenuText(e.target.value)}
                  className="mt-1.5 min-h-[140px] resize-y font-mono text-sm leading-relaxed"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="restaurant" className="text-sm font-medium">
                    Restaurant <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="restaurant"
                    placeholder="e.g. Pizzeria Bianco"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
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
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <Label className="text-sm font-medium">Who's eating?</Label>
                  <span className="text-xs text-muted-foreground">
                    {diners.length} of 8
                  </span>
                </div>
                <div className="space-y-3">
                  {diners.map((d, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border bg-background p-3"
                      data-testid={`diner-row-${i}`}
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder={`Diner ${i + 1}`}
                          value={d.name}
                          onChange={(e) => updateDiner(i, { name: e.target.value })}
                          className="flex-1"
                          data-testid={`diner-name-${i}`}
                        />
                        {diners.length > 2 ? (
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => removeDiner(i)}
                            data-testid={`diner-remove-${i}`}
                            aria-label={`Remove diner ${i + 1}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {MOODS.map((m) => {
                          const active = d.mood === m;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => updateDiner(i, { mood: m })}
                              data-testid={`diner-mood-${i}-${m}`}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-all",
                                active
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background text-foreground hover:border-primary/40",
                              )}
                            >
                              <span aria-hidden>{moodEmoji(m)}</span>
                              {moodLabel(m)}
                            </button>
                          );
                        })}
                      </div>
                      <Input
                        placeholder="Dietary notes (optional, e.g. vegetarian)"
                        value={d.dietaryNotes}
                        onChange={(e) =>
                          updateDiner(i, { dietaryNotes: e.target.value })
                        }
                        className="mt-2 text-sm"
                        data-testid={`diner-dietary-${i}`}
                      />
                    </div>
                  ))}
                </div>
                {diners.length < 8 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addDiner}
                    className="mt-3 w-full gap-1.5"
                    data-testid="button-add-diner"
                  >
                    <Plus className="h-4 w-4" />
                    Add another diner
                  </Button>
                ) : null}
              </div>

              {errorMsg ? (
                <Alert variant="destructive">
                  <AlertDescription data-testid="form-error">{errorMsg}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="w-full text-base font-medium"
                disabled={analyze.isPending}
                data-testid="button-table-submit"
              >
                <GhostMark className="h-5 w-5" />
                Call the table's order
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface TableResultProps {
  order: TableOrder;
  onShare: () => void;
  copied: boolean;
  onReset: () => void;
}

function TableResultView({ order, onShare, copied, onReset }: TableResultProps) {
  return (
    <div>
      <Card className="overflow-hidden">
        <CardContent className="p-6 md:p-8">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            The table's order
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight md:text-4xl">
            One plate each.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-foreground/90">
            {order.balanceNote}
          </p>
        </CardContent>
      </Card>

      <ol className="mt-4 space-y-3">
        {order.picks.map((p, i) => (
          <li key={i}>
            <Card data-testid={`table-pick-${i}`}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full border border-border bg-background px-2 py-0.5 font-medium text-foreground">
                    {p.forDiner}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5">
                    {moodEmoji(p.mood)} {moodLabel(p.mood)}
                  </span>
                </div>
                <p className="mt-3 font-serif text-2xl font-medium leading-snug">
                  {p.dishName}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {p.why}
                </p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>

      <Card className="mt-4 border-accent/50 bg-accent/5">
        <CardContent className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Get this for the table
          </p>
          <p className="mt-1 font-serif text-xl font-medium" data-testid="table-shared-dish">
            {order.sharedDish}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {order.sharedReason}
          </p>
        </CardContent>
      </Card>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button onClick={onShare} variant="outline" className="flex-1 gap-2">
          <Share2 className="h-4 w-4" />
          {copied ? "Copied" : "Share order"}
        </Button>
        <Button onClick={onReset} className="flex-1">
          New table
        </Button>
      </div>
    </div>
  );
}
