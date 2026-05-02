import type { User } from "@/lib/types";
import { MOCK_USER } from "@/lib/mockData";

// ─────────────────────────────────────────────────────
// SmartGovernance · useUser
// ─────────────────────────────────────────────────────
// Retorna o usuário autenticado atual.
//
// HOJE: retorna mock data (Carlos Ribeiro).
//
// AMANHÃ (Supabase): o corpo desta função troca para:
//
//   const { data: user } = useQuery({
//     queryKey: ["currentUser"],
//     queryFn: async () => {
//       const { data: session } = await supabase.auth.getSession();
//       if (!session?.user) return null;
//       const { data } = await supabase
//         .from("users")
//         .select("*, tenant:tenants(*)")
//         .eq("id", session.user.id)
//         .single();
//       return mapDbUserToDomainUser(data);
//     },
//   });
//
// Os componentes que consomem este hook continuam
// funcionando sem qualquer alteração.
// ─────────────────────────────────────────────────────

export interface UseUserResult {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
}

export function useUser(): UseUserResult {
  return {
    user: MOCK_USER,
    isLoading: false,
    error: null,
  };
}
