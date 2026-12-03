import { CalendarDays } from "lucide-react";

import { formatRestockLong, restockDay, restockMonth } from "@/lib/restock";
import { cn } from "@/lib/utils";

/**
 * Calendar tile + message shown on a sold-out product. With a restock date set in
 * Shopify it shows that date; with none (or one that has passed) it says to check back next week.
 */
export function RestockNotice({ date, className }: { date: string | null; className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3.5",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="w-14 shrink-0 overflow-hidden rounded-md border border-border bg-limestone text-center"
      >
        <div className="bg-pomodoro py-0.5 text-[0.6875rem] font-semibold tracking-wide text-limestone uppercase">
          {date ? restockMonth(date) : "Soon"}
        </div>
        <div className="flex h-[2.125rem] items-center justify-center font-display text-[1.625rem] leading-none tabular-nums">
          {date ? restockDay(date) : <CalendarDays className="size-5 stroke-[1.5]" />}
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-[0.9375rem] font-semibold">
          {date ? `Sold out. Back in stock ${formatRestockLong(date)}.` : "Sold out. Check back next week."}
        </p>
        <p className="mt-0.5 text-[0.875rem] text-muted-foreground">
          {date ? "Check back then to order." : "We're restocking soon."}
        </p>
      </div>
    </div>
  );
}
