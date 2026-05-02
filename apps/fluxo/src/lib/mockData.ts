import type { User, DashboardSummary, DashboardData } from "./types";

// ─────────────────────────────────────────────────────
// SmartGovernance · Mock Data
// ─────────────────────────────────────────────────────
// Dados de exemplo para desenvolvimento offline. Quando
// o Supabase estiver conectado, os hooks (useUser,
// useDashboardSummary) substituem estes valores por
// chamadas reais — os componentes não mudam.
// ─────────────────────────────────────────────────────

export const MOCK_USER: User = {
  id: "user-001",
  fullName: "Carlos Ribeiro",
  initials: "CR",
  email: "carlos.ribeiro@crato.ce.gov.br",
  role: "gestor",
  department: "Sec. Planejamento",
  organization: "Diretoria",
  tenantId: "tenant-crato",
  tenantName: "Crato — CE",
};

export const MOCK_SUMMARY: DashboardSummary = {
  date: "Quinta-feira, 01 de maio",
  metrics: [
    {
      key: "processos_concluidos",
      label: "Processos concluídos",
      value: "1.284",
      icon: "check",
      trend: { direction: "up", label: "+12.4%", sentiment: "good" },
    },
    {
      key: "tempo_medio",
      label: "Tempo médio (dias)",
      value: "8,4",
      icon: "clock",
      // queda no tempo médio é positiva
      trend: { direction: "down", label: "-3.1d", sentiment: "good" },
    },
    {
      key: "gargalos_ativos",
      label: "Gargalos ativos",
      value: "23",
      icon: "warning",
      // queda em gargalos também é positiva
      trend: { direction: "down", label: "-18%", sentiment: "good" },
    },
    {
      key: "aguardando_voce",
      label: "Aguardando você",
      value: "14",
      icon: "doublecheck",
      // alta em pendências é neutra (responsabilidade do usuário)
      trend: { direction: "up", label: "+7", sentiment: "neutral" },
    },
  ],
};

// ─────────────────────────────────────────────────────
// Dashboard operacional — mock completo
// ─────────────────────────────────────────────────────

export const MOCK_DASHBOARD: DashboardData = {
  user: { firstName: "Carlos", period: "17 abr 2026 — 21 mai 2026" },
  notifications: { bell: 3, chat: 7, gear: 2 },
  metrics: [
    {
      key: "processos_abertos",
      value: "1.284",
      label: "Instrumentos ativos",
      icon: "list",
      tone: "cyan",
      trend: { direction: "up", label: "+12.4% (30 dias)", sentiment: "good" },
    },
    {
      key: "contratos_vigentes",
      value: "976",
      label: "Contratos vigentes",
      icon: "shield",
      tone: "cyan",
      trend: { direction: "up", label: "+4.5% (30 dias)", sentiment: "good" },
    },
    {
      key: "gargalos_criticos",
      value: "23",
      label: "Gargalos críticos",
      icon: "grid",
      tone: "rose",
      trend: { direction: "down", label: "-18% (30 dias)", sentiment: "good" },
    },
    {
      key: "valor_empenhado",
      value: "R$ 128M",
      label: "Valor empenhado",
      icon: "bars",
      tone: "violet",
      trend: { direction: "up", label: "+9.2% (30 dias)", sentiment: "good" },
    },
  ],
  flow: [
    {
      key: "vermelho",
      value: 81,
      title: "Atraso crítico",
      caption: "Vermelho · risco alto · ação imediata",
    },
    {
      key: "amarelo",
      value: 45,
      title: "Em atenção",
      caption: "Amarelo · atenção · monitorar",
    },
    {
      key: "azul",
      value: 62,
      title: "Em conformidade",
      caption: "Verde · seguindo o plano",
    },
  ],
  volumeWeekly: [
    { label: "Dom", value: 320 },
    { label: "Seg", value: 380 },
    { label: "Ter", value: 410 },
    { label: "Qua", value: 456 },
    { label: "Qui", value: 442 },
    { label: "Sex", value: 470 },
    { label: "Sáb", value: 460 },
  ],
  volumeHighlight: { label: "Qua", value: 456 },
  budget: [
    { month: "Jan", y2025: 18000, y2026: 16000 },
    { month: "Fev", y2025: 20000, y2026: 22000 },
    { month: "Mar", y2025: 22000, y2026: 28000 },
    { month: "Abr", y2025: 26000, y2026: 32000 },
    { month: "Mai", y2025: 38763, y2026: 30000 },
    { month: "Jun", y2025: 32000, y2026: 38000 },
    { month: "Jul", y2025: 28000, y2026: 30000 },
    { month: "Ago", y2025: 26000, y2026: 25000 },
    { month: "Set", y2025: 24000, y2026: 22000 },
    { month: "Out", y2025: 28000, y2026: 18000 },
    { month: "Nov", y2025: 30000, y2026: 14000 },
    { month: "Dez", y2025: 32000, y2026: 12087 },
  ],
  budgetHighlight: { y2025: 38763, y2026: 12087, month: "Mai" },
  orgAttendance: [
    { label: "Seg", warning: 80, critical: 24 },
    { label: "Ter", warning: 64, critical: 18 },
    { label: "Qua", warning: 84, critical: 30 },
    { label: "Qui", warning: 70, critical: 22 },
    { label: "Sex", warning: 78, critical: 26 },
    { label: "Sáb", warning: 50, critical: 12 },
    { label: "Dom", warning: 70, critical: 18 },
  ],
  contracts: [
    {
      id: "c-001",
      title: "Ponte do Rio Verde",
      city: "São José/SC",
      contractCode: "CT-2025-0184",
      status: "andamento",
      kind: "ponte",
      progress: 78,
      value: "R$ 4.2M",
    },
    {
      id: "c-002",
      title: "UPA Centro-Sul",
      city: "Florianópolis/SC",
      contractCode: "CT-2024-2240",
      status: "concluida",
      kind: "predio",
      progress: 100,
      value: "R$ 12.8M",
    },
    {
      id: "c-003",
      title: "Duplicação SC-401",
      city: "Joinville/SC",
      contractCode: "CT-2025-0902",
      status: "andamento",
      kind: "rodovia",
      progress: 42,
      value: "R$ 86.5M",
    },
    {
      id: "c-004",
      title: "Escola Mun. Vila Nova",
      city: "Blumenau/SC",
      contractCode: "CT-2024-1812",
      status: "concluida",
      kind: "escola",
      progress: 100,
      value: "R$ 3.6M",
    },
    {
      id: "c-005",
      title: "Praça Central Reform.",
      city: "Chapecó/SC",
      contractCode: "CT-2024-3001",
      status: "concluida",
      kind: "praca",
      progress: 100,
      value: "R$ 1.9M",
    },
    {
      id: "c-006",
      title: "ETE Bairro Industrial",
      city: "Itajaí/SC",
      contractCode: "CT-2025-0455",
      status: "andamento",
      kind: "saneamento",
      progress: 35,
      value: "R$ 22.4M",
    },
  ],
};
