import { Link } from "wouter";
import { GhostMark } from "@/components/ghost-mark";
import { Sparkles } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-card/40 py-10">
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2">
          <GhostMark className="h-5 w-5 text-primary" />
          <span className="font-serif">
            <span className="text-foreground">Ghost</span>
            <span className="text-primary">Menu</span>
          </span>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
          <Link href="/order" className="hover:text-foreground">
            Order
          </Link>
          <Link href="/decode" className="hover:text-foreground">
            Decode
          </Link>
          <Link href="/pair" className="hover:text-foreground">
            Pair
          </Link>
          <Link href="/table" className="hover:text-foreground">
            Table
          </Link>
          <Link href="/history" className="hover:text-foreground">
            History
          </Link>
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/story" className="hover:text-foreground">
            Story
          </Link>
        </nav>
        <Link
          href="/story"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-[11px] hover:border-primary/40 hover:text-foreground"
          data-testid="footer-built-with-replit"
        >
          <Sparkles className="h-3 w-3 text-primary" />
          Built with Replit Agent in 24 hours
          <span className="text-muted-foreground">·</span>
          <span className="text-primary">See the story</span>
        </Link>
      </div>
    </footer>
  );
}
