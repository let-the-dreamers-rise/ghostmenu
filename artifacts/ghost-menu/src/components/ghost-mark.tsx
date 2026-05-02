import { cn } from "@/lib/utils";

export function GhostMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("h-7 w-7", className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M6 14a10 10 0 0 1 20 0v11.2c0 .9-1.05 1.4-1.74.81L22 24.2l-2.2 1.84a1.5 1.5 0 0 1-1.92 0L16 24.2l-1.88 1.84a1.5 1.5 0 0 1-1.92 0L10 24.2l-2.26 1.81A1.05 1.05 0 0 1 6 25.2V14z"
        fill="currentColor"
      />
      <circle cx="13" cy="14" r="1.6" fill="hsl(var(--background))" />
      <circle cx="20" cy="14" r="1.6" fill="hsl(var(--background))" />
    </svg>
  );
}

export function GhostMenuLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-serif text-xl tracking-tight", className)}>
      <GhostMark className="h-7 w-7 text-primary" />
      <span>
        <span className="text-foreground">Ghost</span>
        <span className="text-primary">Menu</span>
      </span>
    </span>
  );
}
