# ENV — Guia de preenchimento

> **Como usar este documento:** copie cada bloco para o arquivo `.env.local` na pasta correta (raiz se Caminho A, `apps/fluxo/` se Caminho B), substitua os valores e salve. **Nunca commitar `.env.local` — está no `.gitignore`.**

---

## Onde criar o arquivo

| Caminho de arquitetura | Local do `.env.local` |
|---|---|
| **Caminho A — single-app** | `/Users/narcisofilho/Applications/.../SmartGovernance/.env.local` |
| **Caminho B — monorepo** | `/Users/narcisofilho/Applications/.../SmartGovernance/apps/fluxo/.env.local` |

---

## Bloco 1 — Supabase (PREENCHER AGORA)

Vai conectar o frontend ao seu projeto Supabase recém-criado.

### Onde encontrar cada valor

1. Entre no [dashboard do Supabase](https://supabase.com/dashboard).
2. Selecione o projeto **smartgovernance** que você criou.
3. Menu lateral → **Project Settings** (ícone de engrenagem) → **API**.
4. Copie os valores conforme a tabela abaixo.

### Variáveis a preencher

```env
# URL pública do seu projeto Supabase
# Encontrar em: Project Settings → API → Project URL
# Formato: https://xxxxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_URL=https://zzpnmhgsjrpiefocjmjo.supabase.co

# Chave pública anon — segura para expor no front
# Encontrar em: Project Settings → API → Project API keys → anon public
# Começa com "eyJhbGc..."
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6cG5taGdzanJwaWVmb2NqbWpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2Nzk0NzMsImV4cCI6MjA5MzI1NTQ3M30.ai6gCw-enRD8G6G116nCVClWdrbjQ1RAGuqvGHlZbbE
```

> **Atenção:** existe também uma `service_role key` no painel. **NUNCA** coloque essa no `.env.local` do front — ela tem privilégios de admin e bypassa RLS. Ela vai ser usada **apenas** dentro de Edge Functions, via `supabase secrets set`.

---

## Bloco 2 — Sentry (PREENCHER NA ETAPA 11, NÃO AGORA)

Monitoramento de erros em produção. Só vamos integrar quando o produto for para o ar.

```env
# DSN público do Sentry (ok ficar exposto)
# Encontrar em: Sentry → Settings → Projects → smartgovernance-fluxo → Client Keys (DSN)
# VITE_SENTRY_DSN=https://abc123@o12345.ingest.sentry.io/678901
```

Deixe **comentado** (com `#`) por enquanto.

---

## Bloco 3 — Push Notifications / VAPID (PREENCHER NA ETAPA 9)

Necessário só quando ativar push. Geração das chaves:

```bash
npx web-push generate-vapid-keys
```

Sai algo como:
```
Public Key:  BNa7L_xxx...
Private Key: yyyyyy...
```


# Chave PÚBLICA — pode ficar no front
#VITE_VAPID_PUBLIC_KEY=BGrg6Eb7u_VXCBpNwb_urXGxhUj5ABZ58HX7Gbygiw0tt1bds_h5iB6D5y3rEkTjkN6IKod9onSs_InXDR0D_hk
```

A **PRIVADA** vai como secret no Supabase (não aqui no `.env`):

```bash
supabase secrets set VAPID_PRIVATE_KEY=yyyyyy...
```

---

## Bloco 4 — Resend / Email (PREENCHER NA ETAPA 9)

Provider de email transacional para fallback de notificação. Só configura quando chegar na Etapa 9.

A chave do Resend **NUNCA** vai no front — só em Edge Function, via:
```bash
supabase secrets set RESEND_API_KEY=re_xxx...
```

Não precisa de variável `VITE_*` para isso.

---

## Bloco 5 — Anthropic / IA (MACRO 2 — PREENCHER MUITO DEPOIS)

API key para personas de IA. **NUNCA** no front. Só em Edge Function:

```bash
supabase secrets set ANTHROPIC_API_KEY=sk-ant-xxx...
```

---

## Template completo do `.env.local` para AGORA

Copie tudo abaixo, cole no `.env.local`, e substitua **apenas as duas linhas do Bloco 1** com os valores do seu Supabase. O resto fica comentado para preencher depois.

```env
# ─────────────────────────────────────────────────
# SmartGovernance — Variáveis de ambiente locais
# Arquivo gitignored — NUNCA commitar
# ─────────────────────────────────────────────────

# ── Bloco 1 — Supabase (AGORA) ──────────────────
VITE_SUPABASE_URL=https://SEU_PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...COLE_AQUI

# ── Bloco 2 — Sentry (Etapa 11) ─────────────────
# VITE_SENTRY_DSN=

# ── Bloco 3 — Push VAPID (Etapa 9) ──────────────
# VITE_VAPID_PUBLIC_KEY=BGrg6Eb7u_VXCBpNwb_urXGxhUj5ABZ58HX7Gbygiw0tt1bds_h5iB6D5y3rEkTjkN6IKod9onSs_InXDR0D_hk

# ── Demais secrets (Resend, Anthropic) ──────────
# Não vão aqui — vão em `supabase secrets set` quando chegar a hora.
```

---

## Como confirmar que ficou OK

Depois de salvar o `.env.local`, rode o app:

```bash
# Caminho A (single-app):
npm run dev

# Caminho B (monorepo):
pnpm dev:fluxo
```

Abra o navegador, abra o Console do DevTools (F12). Se as variáveis estiverem corretamente carregadas, **nenhum erro de "supabaseUrl is required"** aparecerá quando integrarmos o cliente Supabase na Etapa 2.

---

## Mesmas variáveis no Vercel (quando subir o deploy)

As mesmas duas variáveis do Bloco 1 precisam ser configuradas no Vercel:

1. Vercel Dashboard → Project → **Settings** → **Environment Variables**
2. Adicionar:
   - `VITE_SUPABASE_URL` = (mesmo valor do `.env.local`)
   - `VITE_SUPABASE_ANON_KEY` = (mesmo valor do `.env.local`)
3. Marcar para **Production**, **Preview** e **Development**
4. Redeployar

---

## Checklist rápido

- [ ] Bloco 1 preenchido com URL e anon key do Supabase
- [ ] Arquivo salvo como `.env.local` no caminho correto (A ou B)
- [ ] `.env.local` aparece no `.gitignore` (já está)
- [ ] App roda localmente sem erro de variável faltando
- [ ] Mesmas duas variáveis cadastradas no Vercel
- [ ] **NÃO** colocou `service_role` no `.env.local` (só anon)
- [ ] **NÃO** commitou `.env.local`

Quando ✅ todos os itens, me avisa que partimos para a Etapa 2 (criar as migrations e integrar o cliente Supabase no front).

---

*Documento auxiliar do `PLANO.md` — Etapa 1 → Etapa 2.*
