import { Link, useLocation } from "wouter";
import { GhostMenuLogo } from "./ghost-mark";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  {
    href: "/order",
    label: "Order",
    match: (p: string) => p === "/order" || p.startsWith("/result"),
  },
  { href: "/decode", label: "Decode", match: (p: string) => p.startsWith("/decode") },
  { href: "/pair", label: "Pair", match: (p: string) => p.startsWith("/pair") },
  { href: "/table", label: "Table", match: (p: string) => p.startsWith("/table") },
  {
    href: "/history",
    label: "History",
    match: (p: string) => p.startsWith("/history"),
  },
  {
    href: "/pricing",
    label: "Pricing",
    match: (p: string) => p.startsWith("/pricing"),
  },
  {
    href: "/story",
    label: "Story",
    match: (p: string) => p.startsWith("/story"),
  },
];

export function SiteHeader() {
  const [location] = useLocation();
  const isLanding = location === "/";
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
                  "hidden rounded-md px-3 py-1.5 transition-colors sm:inline-block",
                  active
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <Button
            asChild
            size="sm"
            variant={isLanding ? "default" : "outline"}
            className="ml-1"
          >
            <Link href="/order">Order now</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
