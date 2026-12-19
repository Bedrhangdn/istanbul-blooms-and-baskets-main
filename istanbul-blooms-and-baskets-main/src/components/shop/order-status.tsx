import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/format";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        status === "cancelled" && "bg-destructive/10 text-destructive",
        status === "delivered" && "bg-accent text-accent-foreground",
        status !== "cancelled" && status !== "delivered" && "bg-secondary text-secondary-foreground",
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-destructive/10 p-4 text-destructive">
        <X className="size-5" />
        <span className="font-medium">Bu sipariş iptal edildi.</span>
      </div>
    );
  }
  const current = ORDER_STATUS_FLOW.indexOf(status);
  return (
    <ol className="grid grid-cols-5 gap-1">
      {ORDER_STATUS_FLOW.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step} className="flex flex-col items-center gap-2 text-center">
            <div className="flex w-full items-center">
              <span className={cn("h-1 flex-1 rounded-full", i === 0 ? "bg-transparent" : done ? "bg-leaf" : "bg-border")} />
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold", done ? "bg-leaf text-leaf-foreground" : "bg-muted text-muted-foreground")}>
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              <span className={cn("h-1 flex-1 rounded-full", i === ORDER_STATUS_FLOW.length - 1 ? "bg-transparent" : i < current ? "bg-leaf" : "bg-border")} />
            </div>
            <span className={cn("text-[11px] leading-tight sm:text-sm", done ? "font-medium text-foreground" : "text-muted-foreground")}>{ORDER_STATUS_LABELS[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
