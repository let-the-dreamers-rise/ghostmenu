export async function shareOrCopy(opts: {
  title: string;
  text: string;
  url?: string;
}): Promise<"shared" | "copied" | "failed"> {
  const url = opts.url ?? window.location.href;
  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title: opts.title, text: opts.text, url });
      return "shared";
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(`${opts.text}\n${url}`);
      return "copied";
    }
    return "failed";
  } catch {
    return "failed";
  }
}
