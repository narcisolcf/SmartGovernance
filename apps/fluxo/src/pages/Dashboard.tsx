import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { DashboardMetricCard } from "@/components/DashboardMetricCard";
import { FlowDonuts } from "@/components/FlowDonuts";
import { VolumeChart } from "@/components/VolumeChart";
import { ContractCardSmall } from "@/components/ContractCardSmall";
import { useUser } from "@/hooks/useUser";
import { useDashboardData } from "@/hooks/useDashboardData";

// ─────────────────────────────────────────────────────
// SmartGovernance · Dashboard
// ─────────────────────────────────────────────────────
// Tela operacional principal. Layout dark consistente
// com a marca (midnight + ciano + violeta).
//
//  ┌─────────┬───────────────────────────────────┐
//  │         │ TopBar (search + notif + avatar)  │
//  │         ├───────────────────────────────────┤
//  │ Sidebar │ Painel + Período                  │
//  │         │ 4× MetricCards (2x2 mobile)       │
//  │         │ Fluxo dos Contratos │ Volume      │
//  │         │ Obras & Contratos                 │
//  └─────────┴───────────────────────────────────┘
//
// Em mobile: Sidebar some, surge BottomNav fixa.
// ─────────────────────────────────────────────────────

type ContractFilter = "todas" | "andamento" | "concluida";

export default function Dashboard() {
  const { user } = useUser();
  const { data } = useDashboardData();
  const [filter, setFilter] = useState<ContractFilter>("todas");

  if (!user || !data) {
    return (
      <main className="min-h-screen grid place-items-center bg-midnight text-ink-dim">
        Carregando…
      </main>
    );
  }

  const filteredContracts =
    filter === "todas"
      ? data.contracts
      : data.contracts.filter((c) => c.status === filter);

  return (
    <div
      className="
        min-h-screen flex
        bg-midnight text-ink
        relative
      "
    >
      {/* Halo radial ambient — costura visual com Welcome */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(76,29,149,0.15), transparent 60%)",
        }}
      />

      {/* Sidebar (desktop) */}
      <Sidebar />

      {/* Coluna direita */}
      <div className="flex-1 min-w-0 relative">
        <div className="px-4 sm:px-6 lg:px-9 pt-5 lg:pt-6 pb-32 lg:pb-12 max-w-[1400px]">
          <TopBar user={user} notifications={data.notifications} />

          {/* Heading + Período */}
          <section className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-3xl sm:text-[30px] font-semibold tracking-tight text-ink">
                Painel
              </h1>
              <p className="mt-1.5 text-[13.5px] text-ink-dim">
                Olá, {data.user.firstName}. Aqui está a saúde dos seus processos hoje.
              </p>
            </div>
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-midnight-surface/60 border border-white/8">
              <div
                className="grid place-items-center h-8 w-8 rounded-lg bg-cyan-400/10 border border-cyan-400/25 text-cyan-200"
                aria-hidden
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.15em] text-ink-fade font-medium">
                  Período
                </div>
                <div className="text-[13px] text-ink font-medium mt-0.5">
                  {data.user.period}
                </div>
              </div>
            </div>
          </section>

          {/* KPIs */}
          <section
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5"
            aria-label="Indicadores principais"
          >
            {data.metrics.map((m) => (
              <DashboardMetricCard key={m.key} metric={m} />
            ))}
          </section>

          {/* Charts row */}
          <section className="grid grid-cols-1 xl:grid-cols-[1.05fr_1fr] gap-4 mb-6">
            {/* Fluxo dos contratos */}
            <article className="p-5 sm:p-6 rounded-2xl bg-midnight-surface/55 backdrop-blur border border-white/8">
              <header className="flex items-start justify-between mb-6 gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-ink tracking-tight">
                    Fluxo dos contratos
                  </h2>
                  <p className="text-[12px] text-ink-dim mt-1">
                    Critérios de criticidade dos andamentos
                  </p>
                </div>
                <button
                  type="button"
                  className="text-ink-dim hover:text-cyan-200 px-2 py-1 transition-colors"
                  aria-label="Mais opções"
                >
                  ⋯
                </button>
              </header>
              <FlowDonuts donuts={data.flow} />
            </article>

            {/* Volume de processos */}
            <article className="p-5 sm:p-6 rounded-2xl bg-midnight-surface/55 backdrop-blur border border-white/8">
              <header className="flex items-start justify-between mb-6 gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-ink tracking-tight">
                    Volume de processos
                  </h2>
                  <p className="text-[12px] text-ink-dim mt-1">
                    Movimentação dos últimos 7 dias
                  </p>
                </div>
                <button
                  type="button"
                  className="
                    inline-flex items-center gap-1.5
                    px-3 py-1.5 rounded-lg text-[12px] font-medium
                    bg-transparent border border-white/15 text-ink-muted
                    hover:border-cyan-400/30 hover:text-cyan-200
                    transition-colors
                  "
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <path d="M7 10l5 5 5-5" />
                    <path d="M12 15V3" />
                  </svg>
                  Salvar relatório
                </button>
              </header>
              <VolumeChart
                points={data.volumeWeekly}
                highlight={data.volumeHighlight}
              />
            </article>
          </section>

          {/* Obras & Contratos */}
          <section>
            <header className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-[22px] font-semibold tracking-tight text-ink">
                  Obras & contratos
                </h2>
                <p className="text-[13px] text-ink-dim mt-1">
                  Acompanhamento contínuo das frentes em execução
                </p>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 p-1 rounded-[10px] bg-midnight-surface/60 border border-white/8 overflow-x-auto max-w-full">
                {(
                  [
                    { key: "todas", label: "Todas" },
                    { key: "andamento", label: "Em andamento" },
                    { key: "concluida", label: "Concluídas" },
                  ] as Array<{ key: ContractFilter; label: string }>
                ).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setFilter(t.key)}
                    className={`
                      px-3.5 py-1.5 rounded-md text-[12.5px] font-medium whitespace-nowrap transition-colors
                      ${
                        filter === t.key
                          ? "bg-cyan-400/12 text-cyan-200 border border-cyan-400/25"
                          : "text-ink-dim border border-transparent hover:text-ink-muted"
                      }
                    `}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {filteredContracts.map((contract) => (
                <ContractCardSmall key={contract.id} contract={contract} />
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Nav (mobile) */}
      <BottomNav />
    </div>
  );
}
