import type { DashboardSummary } from "@/lib/types";
import { MOCK_SUMMARY } from "@/lib/mockData";

// ─────────────────────────────────────────────────────
// SmartGovernance · useDashboardSummary
// ─────────────────────────────────────────────────────
// Retorna o resumo do dashboard executivo da secretaria
// para a tela de boas-vindas.
//
// HOJE: retorna mock data com os 4 KPIs.
//
// AMANHÃ (Supabase): consulta uma view materializada
// que agrega os marcos do tenant + departamento do
// usuário e calcula as métricas. A interface não muda.
// ─────────────────────────────────────────────────────

export interface UseDashboardSummaryResult {
  summary: DashboardSummary | null;
  isLoading: boolean;
  error: Error | null;
}

export function useDashboardSummary(): UseDashboardSummaryResult {
  return {
    summary: MOCK_SUMMARY,
    isLoading: false,
    error: null,
  };
}
