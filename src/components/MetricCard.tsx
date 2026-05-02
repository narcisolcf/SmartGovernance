import { TrendBadge } from "./TrendBadge";
import type { MetricKpi } from "@/lib/types";

// ─────────────────────────────────────────────────────
// SmartGovernance · MetricCard
// ─────────────────────────────────────────────────────
// Card de KPI usado no painel de boas-vindas.
// Cada ícone tem uma cor temática própria, mantendo
// a coerência visual com a estética da marca.
// ─────────────────────────────────────────────────────

interface MetricCardProps {
  metric: MetricKpi;
}

const ICON_MAP = {
  check: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/30",
    svg: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 12.5l5 5 11-11" />
      </svg>
    ),
  },
  clock: {
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/30",
    svg: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  warning: {
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/30",
    svg: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 4l9 16H3l9-16z" />
        <path d="M12 10v4" />
        <circle cx="12" cy="17" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
  doublecheck: {
    color: "text-violet-400",
    bg: "bg-violet-500/10 border-violet-500/30",
    svg: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 13l4 4 8-8" />
        <path d="M11 17l4 4 8-8" />
      </svg>
    ),
  },
} as const;

export function MetricCard({ metric }: MetricCardProps) {
  const icon = ICON_MAP[metric.icon];

  return (
    <article
      className="
        group relative overflow-hidden rounded-2xl
        border border-white/5 bg-midnight-surface/60 backdrop-blur
        p-4 sm:p-5
        transition-all hover:border-cyan-400/30 hover:shadow-glow
      "
    >
      {/* Linha superior: ícone + badge */}
      <header className="flex items-start justify-between mb-6 sm:mb-8">
        <div
          className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border ${icon.bg} ${icon.color}`}
          aria-hidden="true"
        >
          <div className="h-5 w-5 sm:h-6 sm:w-6">{icon.svg}</div>
        </div>
        <TrendBadge
          direction={metric.trend.direction}
          label={metric.trend.label}
          sentiment={metric.trend.sentiment}
        />
      </header>

      {/* Label */}
      <p className="text-[10px] sm:text-xs uppercase tracking-[0.15em] text-ink-fade font-medium mb-2">
        {metric.label}
      </p>

      {/* Valor */}
      <p className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-none">
        {metric.value}
      </p>
    </article>
  );
}
