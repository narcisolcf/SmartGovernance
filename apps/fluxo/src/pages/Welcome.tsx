import { Brand } from "@/components/Brand";
import { UserBadge } from "@/components/UserBadge";
import { HoloOrb } from "@/components/HoloOrb";
import { MetricCard } from "@/components/MetricCard";
import { useUser } from "@/hooks/useUser";
import { useDashboardSummary } from "@/hooks/useDashboardSummary";

// ─────────────────────────────────────────────────────
// SmartGovernance · Welcome
// ─────────────────────────────────────────────────────
// Tela de boas-vindas pós-login. Composição:
//   1. Header com logo, status de sessão e avatar
//   2. HoloOrb central com ícones flutuantes
//   3. Headline "E aí, blz? Vamos produzir?"
//   4. Grid de 4 KPIs (2x2 mobile, 4x1 desktop)
// ─────────────────────────────────────────────────────

export default function Welcome() {
  const { user } = useUser();
  const { summary } = useDashboardSummary();

  // Loading state mínimo — quando os hooks virarem async
  // (Supabase), este fallback faz sentido. Por ora, mock
  // sempre tem dado.
  if (!user || !summary) {
    return (
      <main className="min-h-full grid place-items-center bg-midnight text-ink-dim">
        Carregando…
      </main>
    );
  }

  return (
    <main className="relative min-h-full overflow-hidden bg-midnight text-ink">
      {/* Halo radial ambient — mesma estética do splash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(76,29,149,0.35), transparent 60%)",
        }}
      />

      {/* ═══════════════════════════════════════════════
          HEADER
          ═══════════════════════════════════════════════ */}
      <header className="relative z-10 flex items-center justify-between safe-x py-5 sm:px-12 sm:py-6">
        <Brand />
        <UserBadge user={user} />
      </header>

      {/* ═══════════════════════════════════════════════
          CONTEÚDO PRINCIPAL
          ═══════════════════════════════════════════════ */}
      <div className="relative z-10 safe-x pb-12 sm:px-12">
        {/* Orb central */}
        <div className="flex justify-center mt-4 sm:mt-8">
          {/* Em mobile usa orb menor; desktop usa o tamanho cheio.
              Renderizamos os dois e usamos hidden/block — assim a
              animação não precisa recalcular ao redimensionar. */}
          <div className="block sm:hidden">
            <HoloOrb size={200} />
          </div>
          <div className="hidden sm:block">
            <HoloOrb size={280} />
          </div>
        </div>

        {/* Eyebrow + headline */}
        <section className="mt-8 sm:mt-12 text-center">
          {/* Eyebrow: data + status */}
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/5 px-4 py-1.5 text-[11px] sm:text-xs uppercase tracking-[0.18em] text-cyan-200 font-medium">
            <span
              className="h-1.5 w-1.5 rounded-full bg-operate"
              style={{ boxShadow: "0 0 8px #22C55E" }}
              aria-hidden="true"
            />
            Login realizado · {summary.date}
          </p>

          {/* Título principal — copy informal mantida */}
          <h1 className="mt-5 sm:mt-6 font-display text-3xl sm:text-5xl md:text-6xl font-semibold leading-[1.1] tracking-tight">
            E aí, blz?{" "}
            <span className="text-gradient-brand">Vamos produzir?</span>
          </h1>

          {/* Subtítulo */}
          <p className="mt-3 sm:mt-4 max-w-xl mx-auto text-sm sm:text-base text-ink-muted">
            Aqui está um resumo do que aconteceu enquanto você esteve fora.
            Seus processos seguem em movimento.
          </p>
        </section>

        {/* ═══════════════════════════════════════════════
            GRID DE MÉTRICAS
            mobile: 2x2 — desktop: 4x1
            ═══════════════════════════════════════════════ */}
        <section
          className="mt-8 sm:mt-12 grid gap-3 sm:gap-5 grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto"
          aria-label="Resumo de processos"
        >
          {summary.metrics.map((metric) => (
            <MetricCard key={metric.key} metric={metric} />
          ))}
        </section>

        {/* ═══════════════════════════════════════════════
            CTA INFERIOR
            ═══════════════════════════════════════════════ */}
        <div className="mt-10 sm:mt-14 flex justify-center">
          <button
            type="button"
            className="
              inline-flex items-center gap-2.5
              rounded-xl bg-brand-gradient
              px-6 sm:px-8 py-3.5
              text-sm sm:text-base font-semibold text-midnight-deep
              shadow-glow-lg
              transition-transform hover:-translate-y-0.5 active:translate-y-0
            "
            onClick={() => {
              // Em fase futura: navegar para /painel
              console.log("Navegar para /painel");
            }}
          >
            Ir para o painel
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </main>
  );
}
