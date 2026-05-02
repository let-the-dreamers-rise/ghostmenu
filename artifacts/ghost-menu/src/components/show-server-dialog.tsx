import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ConciergeBell, X } from "lucide-react";

interface ShowServerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dishName: string;
  insiderTip?: string | undefined;
  pairingName?: string | undefined;
  restaurantName?: string | undefined;
}

export function ShowServerDialog({
  open,
  onOpenChange,
  dishName,
  insiderTip,
  pairingName,
  restaurantName,
}: ShowServerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md gap-0 border-primary/40 bg-card p-0 sm:max-w-lg"
        data-testid="show-server-dialog"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <ConciergeBell className="h-3.5 w-3.5 text-primary" />
            Show your server
          </span>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded p-1 text-muted-foreground hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-8 text-center">
          {restaurantName ? (
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              At {restaurantName}
            </p>
          ) : null}
          <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
            I'll have the
          </p>
          <p
            className="mt-2 font-serif text-4xl font-semibold leading-tight tracking-tight md:text-5xl"
            data-testid="show-server-dish"
          >
            {dishName}
          </p>
          {pairingName ? (
            <p className="mt-5 font-serif text-lg italic text-muted-foreground">
              with the <span className="text-foreground">{pairingName}</span>
            </p>
          ) : null}
          {insiderTip ? (
            <div className="mx-auto mt-7 max-w-sm rounded-xl border border-accent/40 bg-accent/10 p-4 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                Tip for the kitchen
              </p>
              <p className="mt-1 text-sm leading-relaxed">{insiderTip}</p>
            </div>
          ) : null}
        </div>
        <div className="border-t border-border px-5 py-3">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => onOpenChange(false)}
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
