import { cn } from "@/lib/utils";

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  variant = "default",
}: {
  title: string;
  value: string;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  variant?: "default" | "positive" | "negative" | "warning";
}) {
  const valueColors = {
    default: "text-slate-100",
    positive: "text-emerald-400",
    negative: "text-red-400",
    warning: "text-amber-400",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {title}
      </p>
      <p className={cn("mt-2 text-2xl font-bold tabular-nums", valueColors[variant])}>
        {value}
      </p>
      {subtitle && (
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}
