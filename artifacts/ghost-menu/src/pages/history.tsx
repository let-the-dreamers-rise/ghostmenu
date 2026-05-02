import { Link } from "wouter";
import { useGetMenuHistory } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GhostMark } from "@/components/ghost-mark";
import { moodEmoji, moodLabel, relativeTime } from "@/lib/format";
import { ArrowRight, AlertCircle } from "lucide-react";

export default function History() {
  const { data, isLoading, isError, error } = useGetMenuHistory();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          Recent picks
        </h1>
        <p className="mt-2 text-muted-foreground">
          The last few orders GhostMenu confidently called.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-border bg-card"
            />
          ))}
        </div>
      ) : isError ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error instanceof Error ? error.message : "Couldn't load history."}
          </AlertDescription>
        </Alert>
      ) : !data || data.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
            <GhostMark className="h-12 w-12 text-primary/60" />
            <div>
              <p className="font-serif text-xl">No picks yet.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Paste a menu and we'll get to work.
              </p>
            </div>
            <Button asChild>
              <Link href="/order">Pick something to order</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.map((item) => (
            <Link
              key={item.id}
              href={`/result/${item.id}`}
              data-testid={`history-item-${item.id}`}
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
      )}
    </div>
  );
}
