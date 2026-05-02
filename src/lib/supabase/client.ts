// ─────────────────────────────────────────────────────────
// SmartGovernance · Cliente Supabase
// ─────────────────────────────────────────────────────────
// Cliente único do Supabase, consumido por todo o app.
// Configurado para:
//   • Auth com persistência em localStorage (sessão sobrevive a reload)
//   • Auto-refresh de token (não precisa relogar a cada hora)
//   • Detecção automática de OAuth callback (futuro Gov.br SSO)
//   • Schema 'core' como default (queries em painel.*/lex.* usam .schema())
//
// Os tipos do banco são gerados automaticamente após
// rodar `supabase gen types typescript` (Etapa 2.8 do PLANO).
// Por enquanto usamos `Database = any` como placeholder.
// ─────────────────────────────────────────────────────────

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// ── Tipo do banco (substituir quando rodar gen types) ──────
// import type { Database } from "./types";
// Por ora:
export type Database = any;

// ── Variáveis de ambiente ──────────────────────────────────
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined;

if (!SUPABASE_URL) {
  throw new Error(
    "VITE_SUPABASE_URL não está definida. Crie um .env.local na raiz do projeto. Ver ENV-PREENCHER.md."
  );
}
if (!SUPABASE_ANON_KEY) {
  throw new Error(
    "VITE_SUPABASE_ANON_KEY não está definida. Crie um .env.local na raiz do projeto. Ver ENV-PREENCHER.md."
  );
}

// ── Cliente único exportado ────────────────────────────────
export const supabase: SupabaseClient<Database> = createClient<Database>(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    auth: {
      // Sessão persiste entre reloads (localStorage)
      persistSession: true,
      // Atualiza JWT automaticamente antes de expirar
      autoRefreshToken: true,
      // Detecta retorno de fluxo OAuth (Gov.br no futuro)
      detectSessionInUrl: true,
      // Storage explícito (importante para PWA + Capacitor futuro)
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
    },
    global: {
      headers: {
        "x-application-name": "smartgovernance-fluxo",
      },
    },
    db: {
      // Schema default. Para queries em painel.*/lex.*, usar:
      //   supabase.schema('painel').from('instrumentos')...
      schema: "core",
    },
  }
);

// ── Helpers de conveniência ───────────────────────────────
/**
 * Wrapper para queries no schema painel.
 * Uso: painel.from('instrumentos').select('*')
 */
export const painel = supabase.schema("painel");

/**
 * Wrapper para queries no schema lex.
 * Uso: lex.from('fi_etps').select('*')
 */
export const lex = supabase.schema("lex");

/**
 * Indica se o cliente está minimamente configurado.
 * Útil para guards que querem evitar 500 antes de mostrar tela.
 */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
