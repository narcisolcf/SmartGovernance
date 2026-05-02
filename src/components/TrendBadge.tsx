import type { TrendDirection, TrendSentiment } from "@/lib/types";

// ─────────────────────────────────────────────────────
// SmartGovernance · TrendBadge
// ─────────────────────────────────────────────────────
// Badge pequeno usado no canto dos cards de métrica.
// Cor depende do sentido da variação (boa/ruim/neutra),
// não da direção (subindo/descendo).
// ─────────────────────────────────────────────────────

interface TrendBadgeProps {
  direction: TrendDirection;
  label: string;
  sentiment: TrendSentiment;
}

const SENTIMENT_STYLES: Record<TrendSentiment, string> = {
  good: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30",
  bad: "bg-red-500/10 text-red-400 border border-red-500/30",
  neutral: "bg-slate-500/10 text-slate-300 border border-slate-500/30",
};

export function TrendBadge({ direction, label, sentiment }: TrendBadgeProps) {
  const arrow =
    direction === "up" ? "▲" : direction === "down" ? "▼" : "•";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${SENTIMENT_STYLES[sentiment]}`}
    >
      <span aria-hidden="true">{arrow}</span>
      {label}
    </span>
  );
}
