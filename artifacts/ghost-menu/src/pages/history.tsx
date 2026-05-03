import { useState } from "react";
import { Link } from "wouter";
import {
  useGetMenuFavorites,
  useGetMenuHistory,
  type MenuHistoryItem,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GhostMark } from "@/components/ghost-mark";
import { moodEmoji, moodLabel, relativeTime } from "@/lib/format";
import { ArrowRight, AlertCircle, Bookmark } from "lucide-react";

type Tab = "recent" | "saved";

export default function History() {
  const [tab, setTab] = useState<Tab>("recent");
  const history = useGetMenuHistory();
  const favorites = useGetMenuFavorites();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          Your picks
        </h1>
        <p className="mt-2 text-muted-foreground">
          Browse what GhostMenu has called recently, or revisit the ones you saved.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="mb-6">
          <TabsTrigger value="recent" data-testid="tab-recent">
            Recent
          </TabsTrigger>
          <TabsTrigger value="saved" data-testid="tab-saved">
            <Bookmark className="h-3.5 w-3.5" />
            Saved
            {favorites.data && favorites.data.length > 0 ? (
              <span className="ml-1 rounded-full bg-muted px-1.5 text-xs text-muted-foreground">
                {favorites.data.length}
              </span>
            ) : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recent">
          <PicksList
            isLoading={history.isLoading}
            isError={history.isError}
            error={history.error}
            items={history.data}
            emptyTitle="No picks yet."
            emptyHint="Paste a menu and we'll get to work."
            showSamples
          />
        </TabsContent>

        <TabsContent value="saved">
          <PicksList
            isLoading={favorites.isLoading}
            isError={favorites.isError}
            error={favorites.error}
            items={favorites.data}
            emptyTitle="No saved picks yet."
            emptyHint="Tap Save on any pick to keep it here for later."
            testIdPrefix="favorite-item"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

const SAMPLE_PICKS: Array<{
  id: string;
  dishName: string;
  tagline: string;
  mood: MenuHistoryItem["mood"];
  restaurantName: string;
  location: string;
}> = [
  {
    id: "sample-1",
    dishName: "Wiseguy pizza",
    tagline: "Smoke, fennel, and a little swagger.",
    mood: "adventurous" as MenuHistoryItem["mood"],
    restaurantName: "Pizzeria Bianco",
    location: "Phoenix, AZ",
  },
  {
    id: "sample-2",
    dishName: "Crab & pork soup dumplings",
    tagline: "Bite the corner, sip first, then everything.",
    mood: "hungry" as MenuHistoryItem["mood"],
    restaurantName: "Joe's Shanghai",
    location: "NYC",
  },
];

function PicksList({
  isLoading,
  isError,
  error,
  items,
  emptyTitle,
  emptyHint,
  testIdPrefix = "history-item",
  showSamples = false,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  items: MenuHistoryItem[] | undefined;
  emptyTitle: string;
  emptyHint: string;
  testIdPrefix?: string;
  showSamples?: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error instanceof Error ? error.message : "Couldn't load picks."}
        </AlertDescription>
      </Alert>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="space-y-4">
        {showSamples ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              This is what your picks will look like
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {SAMPLE_PICKS.map((s) => (
                <Card
                  key={s.id}
                  className="h-full overflow-hidden border-dashed opacity-90"
                  data-testid={`history-sample-${s.id}`}
                >
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5">
                        {moodEmoji(s.mood)} {moodLabel(s.mood)}
                      </span>
                      <span>·</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider">
                        Sample
                      </span>
                    </div>
                    <p className="mt-3 font-serif text-xl font-medium leading-snug">
                      {s.dishName}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      "{s.tagline}"
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">
                      {s.restaurantName} · {s.location}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : null}
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
            <GhostMark className="h-12 w-12 text-primary/60" />
            <div>
              <p className="font-serif text-xl">{emptyTitle}</p>
              <p className="mt-1 text-sm text-muted-foreground">{emptyHint}</p>
            </div>
            <Button asChild>
              <Link href="/order">Pick something to order</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <Link
          key={item.id}
          href={`/result/${item.id}`}
          data-testid={`${testIdPrefix}-${item.id}`}
        >
          <Card className="h-full overflow-hidden transition-colors hover:border-primary/40">
            {item.dishImageDataUrl ? (
              <img
                src={item.dishImageDataUrl}
                alt=""
                className="aspect-[16/10] w-full object-cover"
              />
            ) : null}
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5">
                  {moodEmoji(item.mood)} {moodLabel(item.mood)}
                </span>
                <span>·</span>
                <span>{relativeTime(item.createdAt)}</span>
                {item.favorited ? (
                  <Bookmark className="ml-auto h-3.5 w-3.5 fill-primary text-primary" />
                ) : null}
              </div>
              <p className="mt-3 font-serif text-xl font-medium leading-snug">
                {item.dishName}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                "{item.tagline}"
              </p>
              {item.restaurantName ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  {item.restaurantName}
                  {item.location ? ` · ${item.location}` : ""}
                </p>
              ) : null}
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                See pick <ArrowRight className="h-3 w-3" />
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
