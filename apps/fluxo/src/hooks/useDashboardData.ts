import type { DashboardData } from "@/lib/types";
import { MOCK_DASHBOARD } from "@/lib/mockData";

// ─────────────────────────────────────────────────────
// SmartGovernance · useDashboardData
// ─────────────────────────────────────────────────────
// Pacote completo de dados do dashboard operacional.
//
// HOJE: retorna mock estático.
//
// AMANHÃ (Supabase): cada slice (metrics, flow, budget,
// orgAttendance, contracts) vira uma query separada
// usando TanStack Query, possivelmente com refetch
// periódico para os indicadores vivos.
// ─────────────────────────────────────────────────────

export interface UseDashboardDataResult {
  data: DashboardData | null;
  isLoading: boolean;
  error: Error | null;
}

export function useDashboardData(): UseDashboardDataResult {
  return {
    data: MOCK_DASHBOARD,
    isLoading: false,
    error: null,
  };
}
