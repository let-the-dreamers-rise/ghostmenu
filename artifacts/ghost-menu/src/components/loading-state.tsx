import { useEffect, useState } from "react";
import { GhostMark } from "./ghost-mark";

const DEFAULT_STAGES = [
  "Reading the menu…",
  "Asking the locals…",
  "Cross-checking Reddit and Yelp…",
  "Plating the picture…",
  "Picking the one you actually want…",
];

interface Props {
  stages?: string[];
  subline?: string;
}

export function LoadingState({ stages, subline }: Props) {
  const list = stages ?? DEFAULT_STAGES;
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      setI((prev) => Math.min(prev + 1, list.length - 1));
    }, 2200);
    return () => window.clearInterval(id);
  }, [list.length]);

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative">
        <GhostMark className="h-16 w-16 text-primary animate-bounce" />
        <div className="absolute -inset-4 rounded-full bg-primary/10 blur-xl -z-10 animate-pulse" />
      </div>
      <p className="mt-6 font-serif text-2xl text-foreground">{list[i]}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {subline ?? "Hang tight — finding the move usually takes a few seconds."}
      </p>
    </div>
  );
}
