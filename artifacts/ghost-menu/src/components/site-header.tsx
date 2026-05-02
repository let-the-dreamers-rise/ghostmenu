import { Link, useLocation } from "wouter";
import { GhostMenuLogo } from "./ghost-mark";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [location] = useLocation();
  const isHistory = location.startsWith("/history");
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="hover-elevate rounded-md px-1 py-0.5">
          <GhostMenuLogo />
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/"
            className={cn(
              "rounded-md px-3 py-1.5 transition-colors",
              !isHistory
                ? "text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Order
          </Link>
          <Link
            href="/history"
            className={cn(
              "rounded-md px-3 py-1.5 transition-colors",
              isHistory
                ? "text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            History
          </Link>
        </nav>
      </div>
    </header>
  );
}
