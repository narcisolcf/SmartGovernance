// ─────────────────────────────────────────────────────
// SmartGovernance · HoloOrb
// ─────────────────────────────────────────────────────
// Ilustração central da tela de boas-vindas.
// Composta por:
//   - Anéis pontilhados rotacionando (ciano e violeta)
//   - Núcleo pulsante com gradiente radial
//   - Marcações radiais (60 segmentos)
//   - Ícones flutuantes ao redor (decoração)
// ─────────────────────────────────────────────────────

interface HoloOrbProps {
  /** Tamanho em pixels. Padrão 280 (desktop). Use ~200 em mobile. */
  size?: number;
}

export function HoloOrb({ size = 280 }: HoloOrbProps) {
  const cyan = "#22D3EE";
  const violet = "#A78BFA";

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Halo difuso ao redor */}
      <div
        className="absolute rounded-full blur-2xl"
        style={{
          inset: -size * 0.15,
          background: `radial-gradient(circle, ${cyan}33 0%, transparent 60%)`,
        }}
      />

      {/* Anel externo pontilhado ciano */}
      <div
        className="absolute inset-0 rounded-full animate-spin-slow"
        style={{ border: `1px dashed ${cyan}cc` }}
      />

      {/* Anel intermediário violeta */}
      <div
        className="absolute rounded-full animate-spin-reverse"
        style={{
          inset: size * 0.07,
          border: `1px dashed ${violet}aa`,
        }}
      />

      {/* Marcações radiais (60 segmentos) */}
      <svg
        viewBox="0 0 100 100"
        className="absolute animate-spin-very-slow"
        style={{ inset: size * 0.13 }}
      >
        {Array.from({ length: 60 }).map((_, i) => {
          const angle = (i / 60) * Math.PI * 2;
          const r1 = 48;
          const r2 = i % 5 === 0 ? 42 : 45;
          const isMajor = i % 5 === 0;
          return (
            <line
              key={i}
              x1={50 + Math.cos(angle) * r1}
              y1={50 + Math.sin(angle) * r1}
              x2={50 + Math.cos(angle) * r2}
              y2={50 + Math.sin(angle) * r2}
              stroke={isMajor ? cyan : "#67E8F9"}
              strokeWidth={isMajor ? 1.2 : 0.6}
              opacity={isMajor ? 1 : 0.5}
            />
          );
        })}
      </svg>

      {/* Núcleo pulsante */}
      <div
        className="absolute rounded-full grid place-items-center animate-pulse-glow"
        style={{
          inset: size * 0.22,
          background:
            "radial-gradient(circle at 35% 30%, rgba(34,211,238,0.35), rgba(15,23,42,0.85) 70%)",
          border: `1px solid ${cyan}88`,
          color: "#E0F7FF",
        }}
      >
        <svg
          width={size * 0.32}
          height={size * 0.32}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 8px ${cyan})` }}
        >
          <circle cx="12" cy="9" r="6" />
          <path d="M9 14l-2 7 5-3 5 3-2-7" />
          <path d="M9.5 9l2 2L15 7.5" />
        </svg>
      </div>

      {/* Ícones flutuantes ao redor */}
      <FloatingIcon
        position="top-left"
        size={size}
        color="#22D3EE"
        delay={0}
      >
        {/* gráfico de barras */}
        <rect x="3" y="14" width="3" height="6" rx="1" />
        <rect x="9" y="9" width="3" height="11" rx="1" />
        <rect x="15" y="5" width="3" height="15" rx="1" />
      </FloatingIcon>

      <FloatingIcon
        position="top-right"
        size={size}
        color="#A78BFA"
        delay={1.2}
      >
        {/* engrenagem */}
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
      </FloatingIcon>

      <FloatingIcon
        position="bottom-left"
        size={size}
        color="#F97316"
        delay={2.4}
      >
        {/* engrenagens duplas */}
        <circle cx="9" cy="12" r="3" />
        <circle cx="16" cy="9" r="2" />
        <path d="M9 7v2M9 15v2M5 12h2M11 12h2" />
      </FloatingIcon>

      <FloatingIcon
        position="bottom-right"
        size={size}
        color="#67E8F9"
        delay={3.6}
      >
        {/* gráfico de linha crescente */}
        <path d="M3 17l5-5 4 4 8-8" />
        <path d="M14 8h6v6" />
      </FloatingIcon>
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Subcomponente: ícone decorativo flutuante
// ─────────────────────────────────────────────────────

interface FloatingIconProps {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  size: number;
  color: string;
  delay: number;
  children: React.ReactNode;
}

const POSITION_OFFSETS = {
  "top-left": { top: "8%", left: "4%" },
  "top-right": { top: "10%", right: "0%" },
  "bottom-left": { bottom: "10%", left: "4%" },
  "bottom-right": { bottom: "8%", right: "4%" },
} as const;

function FloatingIcon({
  position,
  size,
  color,
  delay,
  children,
}: FloatingIconProps) {
  const iconSize = size * 0.18;
  const offset = POSITION_OFFSETS[position];

  return (
    <div
      className="absolute animate-float"
      style={{
        ...offset,
        width: iconSize,
        height: iconSize,
        animationDelay: `${delay}s`,
      }}
    >
      <div
        className="flex h-full w-full items-center justify-center rounded-xl"
        style={{
          background: `${color}1A`,
          border: `1px solid ${color}66`,
          color,
          boxShadow: `0 0 16px ${color}55`,
        }}
      >
        <svg
          width="60%"
          height="60%"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}
