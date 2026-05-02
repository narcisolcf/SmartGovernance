import type { DashboardMetric } from "@/lib/types";

// ─────────────────────────────────────────────────────
// SmartGovernance · DashboardMetricCard
// ─────────────────────────────────────────────────────
// Card de KPI maior que o do Welcome — tem ícone à
// esquerda e valor + label à direita, formato horizontal.
// Usado no painel principal do dashboard.
// ─────────────────────────────────────────────────────

interface Props {
  metric: DashboardMetric;
}

const ICON_MAP = {
  list: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 13l5 5L20 7" />
    </svg>
  ),
  shield: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
    </svg>
  ),
  grid: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4l9 16H3l9-16z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="17" r="0.5" fill="currentColor" />
    </svg>
  ),
  bars: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M7 14l4-4 4 4 5-7" />
    </svg>
  ),
};

const TONE_STYLES = {
  cyan: "bg-cyan-400/10 text-cyan-200 border-cyan-400/25",
  violet: "bg-violet-400/10 text-violet-200 border-violet-400/25",
  amber: "bg-amber-400/10 text-amber-200 border-amber-400/25",
  rose: "bg-red-500/10 text-red-300 border-red-500/25",
} as const;

const TREND_STYLES = {
  good: "text-emerald-300 bg-emerald-500/8 border-emerald-500/20",
  bad: "text-red-300 bg-red-500/8 border-red-500/20",
  neutral: "text-slate-300 bg-slate-500/8 border-slate-500/20",
} as const;

export function DashboardMetricCard({ metric }: Props) {
  const arrow =
    metric.trend.direction === "up"
      ? "▲"
      : metric.trend.direction === "down"
      ? "▼"
      : "•";

  return (
    <article
      className="
        flex items-start gap-3.5
        p-4 sm:p-5 rounded-2xl
        bg-midnight-surface/55 backdrop-blur
        border border-white/8
        hover:border-cyan-400/20 hover:shadow-[0_0_24px_rgba(34,211,238,0.08)]
        transition-all
      "
    >
      <div
        className={`
          h-11 w-11 grid place-items-center shrink-0
          rounded-xl border
          ${TONE_STYLES[metric.tone]}
        `}
        aria-hidden
      >
        {ICON_MAP[metric.icon]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display text-[22px] sm:text-[28px] font-semibold text-ink leading-none tracking-tight">
          {metric.value}
        </div>
        <div className="text-[12px] text-ink-dim mt-1.5 mb-2">
          {metric.label}
        </div>
        <span
          className={`
            inline-flex items-center gap-1
            text-[11px] font-medium
            px-2 py-0.5 rounded-md border
            ${TREND_STYLES[metric.trend.sentiment]}
          `}
        >
          <span aria-hidden>{arrow}</span>
          {metric.trend.label}
        </span>
      </div>
    </article>
  );
}
