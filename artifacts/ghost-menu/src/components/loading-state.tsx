import { useEffect, useState } from "react";
import { GhostMark } from "./ghost-mark";

const STAGES = [
  "Reading the menu…",
  "Asking the locals…",
  "Cross-checking Reddit and Yelp…",
  "Picking the one you actually want…",
];

export function LoadingState() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      setI((prev) => Math.min(prev + 1, STAGES.length - 1));
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative">
        <GhostMark className="h-16 w-16 text-primary animate-bounce" />
        <div className="absolute -inset-4 rounded-full bg-primary/10 blur-xl -z-10 animate-pulse" />
      </div>
      <p className="mt-6 font-serif text-2xl text-foreground">{STAGES[i]}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Hang tight — finding the move usually takes a few seconds.
      </p>
    </div>
  );
}
