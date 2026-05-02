// ─────────────────────────────────────────────────────
// SmartGovernance · Brand
// ─────────────────────────────────────────────────────
// Logo + nome da plataforma. Usado no header de várias
// telas. Compacto por padrão; oculta o subtítulo em
// telas muito pequenas para preservar espaço.
// ─────────────────────────────────────────────────────

interface BrandProps {
  /** Esconde o subtítulo "GOVERNANÇA DE PROCESSOS" em mobile. Default true. */
  responsiveTagline?: boolean;
}

export function Brand({ responsiveTagline = true }: BrandProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Logo */}
      <div className="grid h-9 w-9 place-items-center rounded-[9px] bg-brand-gradient text-midnight shadow-glow">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
          <path d="M9 12l2.2 2.2L15 10.5" />
        </svg>
      </div>
      {/* Nome + tagline */}
      <div className="flex flex-col leading-[1.05]">
        <span className="font-display text-[17px] font-semibold tracking-tight text-ink">
          Smart<span className="text-cyan-200">Governance</span>
        </span>
        <span
          className={`text-[10px] uppercase tracking-[0.15em] text-ink-fade ${
            responsiveTagline ? "hidden sm:inline" : ""
          }`}
        >
          Governança de processos
        </span>
      </div>
    </div>
  );
}
