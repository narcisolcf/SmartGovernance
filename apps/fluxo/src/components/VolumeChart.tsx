import type { VolumePoint } from "@/lib/types";

// ─────────────────────────────────────────────────────
// SmartGovernance · VolumeChart
// ─────────────────────────────────────────────────────
// Gráfico de área mostrando volume de processos nos
// últimos 7 dias. Renderizado em SVG puro (sem libs).
// Tem highlight num ponto específico com tooltip.
//
// O gráfico é 100% dirigido pelos dados — calcula min,
// max e o caminho automaticamente.
// ─────────────────────────────────────────────────────

interface Props {
  points: VolumePoint[];
  highlight: { label: string; value: number };
}

const W = 460;
const H = 180;
const PAD_X = 0;
const PAD_TOP = 20;
const PAD_BOTTOM = 30;

export function VolumeChart({ points, highlight }: Props) {
  if (points.length === 0) return null;

  const values = points.map((p) => p.value);
  const min = Math.min(...values) * 0.9;
  const max = Math.max(...values) * 1.05;
  const range = max - min || 1;

  // Coordenadas
  const usableW = W - PAD_X * 2;
  const usableH = H - PAD_TOP - PAD_BOTTOM;
  const stepX = usableW / (points.length - 1);

  const coords = points.map((p, i) => ({
    x: PAD_X + i * stepX,
    y: PAD_TOP + usableH - ((p.value - min) / range) * usableH,
    value: p.value,
    label: p.label,
  }));

  // Smooth path via curva (cardinal-like aproximação simples)
  const linePath = coords
    .map((c, i) => {
      if (i === 0) return `M${c.x.toFixed(1)},${c.y.toFixed(1)}`;
      const prev = coords[i - 1];
      const cpX = (prev.x + c.x) / 2;
      return `C${cpX.toFixed(1)},${prev.y.toFixed(1)} ${cpX.toFixed(1)},${c.y.toFixed(1)} ${c.x.toFixed(1)},${c.y.toFixed(1)}`;
    })
    .join(" ");

  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(PAD_TOP + usableH).toFixed(1)} L${coords[0].x.toFixed(1)},${(PAD_TOP + usableH).toFixed(1)} Z`;

  // Highlight: encontra o ponto mais próximo do valor
  const hi = coords.reduce((acc, c) =>
    Math.abs(c.value - highlight.value) < Math.abs(acc.value - highlight.value) ? c : acc
  );

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full h-[180px]"
        preserveAspectRatio="none"
        aria-label="Gráfico de volume de processos"
      >
        <defs>
          <linearGradient id="vol-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Área */}
        <path d={areaPath} fill="url(#vol-area)" />

        {/* Linha */}
        <path
          d={linePath}
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Linha vertical do highlight */}
        <line
          x1={hi.x}
          y1={PAD_TOP - 4}
          x2={hi.x}
          y2={PAD_TOP + usableH}
          stroke="rgba(34,211,238,0.5)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Ponto highlight */}
        <circle
          cx={hi.x}
          cy={hi.y}
          r="5"
          fill="#22D3EE"
          stroke="#080F21"
          strokeWidth="2"
        />
      </svg>

      {/* Tooltip flutuante */}
      <div
        className="absolute -top-1 px-2.5 py-1 rounded-md bg-midnight/90 border border-cyan-400/40 text-[11px] font-medium text-ink"
        style={{
          left: `${(hi.x / W) * 100}%`,
          transform: "translateX(-50%)",
        }}
      >
        {highlight.value} processos
      </div>

      {/* Eixo X */}
      <div className="grid grid-cols-7 mt-2 text-[11px] text-ink-fade text-center">
        {points.map((p) => (
          <span key={p.label}>{p.label}</span>
        ))}
      </div>
    </div>
  );
}
