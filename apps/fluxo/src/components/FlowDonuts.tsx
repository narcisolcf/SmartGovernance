import type { FlowDonut } from "@/lib/types";

// ─────────────────────────────────────────────────────
// SmartGovernance · FlowDonuts
// ─────────────────────────────────────────────────────
// Três donuts SVG lado a lado mostrando criticidade dos
// andamentos: Vermelho (atraso crítico), Amarelo (em
// atenção), Verde (em conformidade). Cada donut tem
// gradiente sutil para destacar.
// ─────────────────────────────────────────────────────

interface Props {
  donuts: FlowDonut[];
}

const COLORS = {
  vermelho: { from: "#F87171", to: "#E24B4A", dot: "#F87171", label: "Vermelho" },
  amarelo: { from: "#FBBF24", to: "#EF9F27", dot: "#FBBF24", label: "Amarelo" },
  azul: { from: "#4ADE80", to: "#22C55E", dot: "#4ADE80", label: "Verde" },
} as const;

const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ≈ 301.59

export function FlowDonuts({ donuts }: Props) {
  return (
    <div className="flex flex-col sm:flex-row justify-around items-center gap-6 sm:gap-4">
      {donuts.map((donut) => (
        <Donut key={donut.key} donut={donut} />
      ))}
    </div>
  );
}

function Donut({ donut }: { donut: FlowDonut }) {
  const colors = COLORS[donut.key];
  const dash = (donut.value / 100) * CIRCUMFERENCE;
  const gap = CIRCUMFERENCE - dash;
  const gradId = `grad-${donut.key}`;

  return (
    <div className="text-center">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colors.from} />
            <stop offset="100%" stopColor={colors.to} />
          </linearGradient>
        </defs>
        {/* Trilho */}
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          stroke="rgba(148,163,184,0.1)"
          strokeWidth="10"
          fill="none"
        />
        {/* Progresso */}
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          stroke={`url(#${gradId})`}
          strokeWidth="10"
          fill="none"
          strokeDasharray={`${dash} ${gap}`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        />
        {/* Texto central */}
        <text
          x="60"
          y="68"
          textAnchor="middle"
          fontFamily="Space Grotesk, sans-serif"
          fontSize="22"
          fontWeight="600"
          fill="#F1F5F9"
        >
          {donut.value}%
        </text>
      </svg>
      <div className="mt-3 text-[13px] font-medium text-ink">{donut.title}</div>
      <div className="mt-1 text-[11.5px] text-ink-dim leading-snug max-w-[180px] mx-auto flex items-center justify-center gap-1.5">
        <span
          className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
          style={{ background: colors.dot }}
        />
        <span>{donut.caption}</span>
      </div>
    </div>
  );
}
