import type { ContractCard } from "@/lib/types";

// ─────────────────────────────────────────────────────
// SmartGovernance · ContractCardSmall
// ─────────────────────────────────────────────────────
// Cartão pequeno de obra/contrato exibido em grid no
// rodapé do dashboard. Tem tag de status, título, meta
// e barra de progresso com gradiente da marca.
// ─────────────────────────────────────────────────────

interface Props {
  contract: ContractCard;
}

const STATUS_LABEL: Record<ContractCard["status"], string> = {
  andamento: "Andamento",
  concluida: "Concluída",
};

const STATUS_STYLE: Record<ContractCard["status"], string> = {
  andamento: "bg-amber-400/12 text-amber-200 border-amber-400/25",
  concluida: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
};

export function ContractCardSmall({ contract }: Props) {
  return (
    <article
      className="
        p-4 rounded-2xl
        bg-midnight-surface/55 backdrop-blur
        border border-white/8
        hover:border-cyan-400/25 hover:-translate-y-0.5
        transition-all cursor-pointer
      "
      aria-label={`Contrato ${contract.title} — ${STATUS_LABEL[contract.status]}`}
    >
      <span
        className={`
          inline-block px-2 py-0.5 rounded-md mb-3
          text-[10px] uppercase tracking-wider font-semibold
          border ${STATUS_STYLE[contract.status]}
        `}
      >
        {STATUS_LABEL[contract.status]}
      </span>

      <div className="font-display text-[14.5px] font-semibold text-ink leading-tight">
        {contract.title}
      </div>
      <div className="text-[11.5px] text-ink-fade mt-1 mb-4">
        {contract.city} · {contract.contractCode}
      </div>

      <div className="flex justify-between items-center text-[11.5px] mb-1.5">
        <span className="text-cyan-200 font-semibold">{contract.progress}%</span>
        <span className="text-ink-dim">{contract.value}</span>
      </div>

      <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-gradient"
          style={{ width: `${contract.progress}%` }}
        />
      </div>
    </article>
  );
}
