import { Link, useLocation } from "wouter";
import { GhostMenuLogo } from "./ghost-mark";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Order", match: (p: string) => p === "/" || p.startsWith("/result") },
  { href: "/table", label: "Table", match: (p: string) => p.startsWith("/table") },
  { href: "/history", label: "History", match: (p: string) => p.startsWith("/history") },
];

export function SiteHeader() {
  const [location] = useLocation();
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="hover-elevate rounded-md px-1 py-0.5">
          <GhostMenuLogo />
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {NAV.map((item) => {
            const active = item.match(location);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-1.5 transition-colors",
                  active
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
