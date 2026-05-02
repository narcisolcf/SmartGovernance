// ─────────────────────────────────────────────────────
// SmartGovernance · Tipos do domínio
// ─────────────────────────────────────────────────────
// Centraliza as interfaces que descrevem os dados que
// circulam pela aplicação. Mantém os componentes UI
// desacoplados da fonte de dados (mock hoje, Supabase
// amanhã).
// ─────────────────────────────────────────────────────

export type UserRole = "master" | "gestor" | "visualizador";

export interface User {
  id: string;
  fullName: string;
  initials: string;
  email: string;
  role: UserRole;
  department: string;     // ex: "Sec. Planejamento"
  organization: string;   // ex: "Diretoria"
  tenantId: string;       // município
  tenantName: string;     // ex: "Crato — CE"
}

export type TrendDirection = "up" | "down" | "neutral";

// Indica se a tendência é positiva ou negativa do ponto
// de vista do gestor — uma queda em "Tempo Médio" é boa,
// uma alta em "Gargalos" é ruim. Por isso este flag.
export type TrendSentiment = "good" | "bad" | "neutral";

export interface MetricKpi {
  key: string;             // ex: "processos_concluidos"
  label: string;
  value: string;           // já formatado: "1.284", "8,4"
  trend: {
    direction: TrendDirection;
    label: string;         // ex: "+12.4%", "-3.1d"
    sentiment: TrendSentiment;
  };
  icon: "check" | "clock" | "warning" | "doublecheck";
}

export interface DashboardSummary {
  date: string;            // ex: "Quinta-feira, 01 de maio"
  metrics: MetricKpi[];
}

// ─────────────────────────────────────────────────────
// Dashboard operacional (tela /dashboard)
// ─────────────────────────────────────────────────────

/** Métrica grande no topo do dashboard. */
export interface DashboardMetric {
  key: string;
  value: string;
  label: string;
  icon: "list" | "shield" | "grid" | "bars";
  /** Cor temática para o ícone. */
  tone: "cyan" | "violet" | "amber" | "rose";
  trend: {
    direction: TrendDirection;
    label: string;          // ex: "+12.4% (30 dias)"
    sentiment: TrendSentiment;
  };
}

/** Um donut do widget "Fluxo dos Contratos". */
export interface FlowDonut {
  key: "vermelho" | "amarelo" | "azul";
  value: number;            // 0-100
  title: string;            // ex: "Atraso crítico"
  caption: string;          // ex: "Vermelho · risco alto · ação imediata"
}

/** Ponto da série temporal de Volume de Processos. */
export interface VolumePoint {
  label: string;            // ex: "Seg"
  value: number;            // ex: 456
}

/** Ponto da série de Execução Orçamentária (mensal). */
export interface BudgetPoint {
  month: string;            // "Jan"..."Dez"
  y2025: number;
  y2026: number;
}

/** Ponto da série de Atendimentos por Órgão (barras empilhadas). */
export interface OrgAttendancePoint {
  label: string;            // dia da semana
  warning: number;          // amarelo (parte de cima)
  critical: number;         // vermelho (parte de baixo)
}

/** Cartão de obra/contrato no carrossel inferior. */
export interface ContractCard {
  id: string;
  title: string;
  city: string;
  contractCode: string;
  status: "andamento" | "concluida";
  /** Tipo da obra — vira o ícone à esquerda. */
  kind: "ponte" | "predio" | "rodovia" | "escola" | "praca" | "saneamento";
  progress: number;         // 0-100
  value: string;            // formatado: "R$ 4.2M"
}

/** Pacote completo de dados do dashboard. */
export interface DashboardData {
  user: { firstName: string; period: string };
  metrics: DashboardMetric[];
  flow: FlowDonut[];
  volumeWeekly: VolumePoint[];
  volumeHighlight: { label: string; value: number };
  budget: BudgetPoint[];
  budgetHighlight: { y2025: number; y2026: number; month: string };
  orgAttendance: OrgAttendancePoint[];
  contracts: ContractCard[];
  notifications: { bell: number; chat: number; gear: number };
}
