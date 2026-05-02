import { Globe, MessageSquare, Newspaper, Star } from "lucide-react";
import type { LocalSourceSource } from "@workspace/api-client-react";

export function SourceIcon({
  source,
  className,
}: {
  source: LocalSourceSource | string;
  className?: string;
}) {
  switch (source) {
    case "reddit":
      return <MessageSquare className={className} />;
    case "yelp":
      return <Star className={className} />;
    case "news":
      return <Newspaper className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export function sourceLabel(source: LocalSourceSource | string): string {
  switch (source) {
    case "reddit":
      return "Reddit";
    case "yelp":
      return "Yelp";
    case "news":
      return "Local news";
    default:
      return "Local blog";
  }
}
