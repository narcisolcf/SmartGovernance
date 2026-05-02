# SmartGovernance — Plano de Desenvolvimento

**Documento vivo de roadmap.** Atualizado a cada fim de etapa.
**Última revisão:** Maio de 2026 — versão 2.0 (arquitetura modular vendável)

---

## Sumário executivo

SmartGovernance é uma **plataforma única** (1 app, 1 deploy, 1 banco, 1 domínio) com **módulos contratáveis separadamente** voltada para o Poder Público brasileiro. Vive fora do govstack, com infra própria.

A plataforma abriga dois módulos principais (mais futuros) e cada cliente (município) contrata o que quer:

- **Painel Gerencial** — governança transversal de fluxo contratual (materializa o método de consultoria da Expert)
- **LexArena** — operação jurídica do ciclo de licitação Lei 14.133/2021, dividido em 5 sub-módulos vendáveis

Cada módulo e sub-módulo é uma SKU independente. O cliente paga só pelo que usa. O sistema bloqueia automaticamente o que não foi contratado, com regras configuráveis pelo Master (Expert).

**Macro 1 — MVP** entrega Painel Gerencial operacional para o piloto Crato.
**Macro 2 — LexArena + expansão** entrega os 5 sub-módulos jurídicos e novos módulos.

---

## 1. Arquitetura: app único com módulos

### 1.1. Stack consolidada

| Camada | Tecnologia | Status |
|---|---|---|
| Build | Vite 6 + TypeScript | ✓ instalado |
| UI | React 18 + Tailwind 3 | ✓ instalado |
| Roteamento | React Router 6 | ✓ instalado |
| PWA | vite-plugin-pwa (Workbox) | ✓ configurado |
| Estado servidor | TanStack Query | ⏳ Etapa 3 |
| Estado local | Zustand | ⏳ Etapa 4 |
| Backend | Supabase (Postgres + Auth + RLS + Edge Functions + Storage) | ⏳ Etapa 2 |
| Notificações | Web Push API (VAPID) | ⏳ Etapa 9 |
| Empacotamento mobile | Capacitor | 🔮 Macro 2 |
| Tipografia | Space Grotesk + Inter | ✓ configurado |
| Hospedagem | Vercel | ⏳ Etapa 1.7 |

### 1.2. Estrutura de pastas (single-app, dentro do repo SmartGovernance)

```
SmartGovernance/                      ← repositório raiz
├── package.json                      ← single-app (NÃO monorepo)
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── index.html
├── public/
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   └── icons/
├── src/
│   ├── main.tsx
│   ├── App.tsx                       ← roteamento de alto nível
│   ├── index.css
│   │
│   ├── shared/                       ← TUDO que é usado por mais de um módulo
│   │   ├── components/               (Brand, UserBadge, MetricCard, TrendBadge, HoloOrb…)
│   │   ├── layout/                   (AppLayout, Sidebar, BottomNav, TopBar, AuthGuard, ModuleGuard)
│   │   ├── hooks/                    (useUser, useAuth, useTenant, useUserModules)
│   │   ├── lib/                      (supabase client, types globais)
│   │   └── ui/                       (DataTable, FormDialog, ConfirmDialog reutilizáveis)
│   │
│   ├── modules/
│   │   ├── painel/                   ← Módulo Painel Gerencial (SKU: PAINEL_GERENCIAL)
│   │   │   ├── pages/                (Dashboard, Instrumentos, Alertas, Diagnóstico)
│   │   │   ├── components/           (FlowDonuts, ContractCardSmall, VolumeChart, TimelineMarcos)
│   │   │   ├── hooks/                (useDashboardData, useInstrumentos, useMarcos, useAlertas)
│   │   │   ├── lib/                  (mockData, types específicos)
│   │   │   └── routes.tsx
│   │   │
│   │   └── lex/                      ← Módulo LexArena (5 sub-módulos vendáveis)
│   │       ├── shared/               (componentes comuns entre sub-módulos)
│   │       ├── fase-interna/         (SKU: LEX_FASE_INTERNA)
│   │       │   ├── pages/            (ETP, TR, Pesquisa de Preços, Mapa Comparativo)
│   │       │   ├── components/
│   │       │   ├── hooks/
│   │       │   └── routes.tsx
│   │       ├── disputa/              (SKU: LEX_DISPUTA)
│   │       │   └── pages/            (Pregão, Concorrência, Dispensa, Inexigibilidade, Atas)
│   │       ├── recursos/             (SKU: LEX_RECURSOS)
│   │       │   └── pages/            (Impugnações, Recursos Administrativos)
│   │       ├── contratos/            (SKU: LEX_CONTRATOS)
│   │       │   └── pages/            (Minutas, Aditivos, Repactuações, Vigência)
│   │       └── execucao/             (SKU: LEX_EXECUCAO)
│   │           └── pages/            (Fiscalização, Medições, Atestos, Recebimentos)
│   │
│   └── pages/                        ← telas globais
│       ├── Welcome.tsx
│       ├── Login.tsx
│       ├── ModuleSelector.tsx        ← cliente escolhe módulo após login
│       ├── Upgrade.tsx               ← CTA quando rota de módulo não contratado
│       ├── 403.tsx
│       └── 404.tsx
│
├── supabase/
│   ├── migrations/                   ← SQL versionado, IMUTÁVEL
│   └── functions/                    ← Edge Functions Deno
└── .github/workflows/ci.yml
```

### 1.3. Schema do banco (1 Supabase, 3 schemas)

```
core.*                                ← Compartilhado entre todos os módulos
├── tenants                           (municípios)
├── users                             (perfil estendido de auth.users)
├── organizations                     (secretarias do tenant)
├── agents                            (servidores)
├── audit_log
├── tenant_modulos                    (gating de venda — UMA LINHA POR SKU CONTRATADA)
├── platform_config                   (defaults globais — Master configura)
├── push_subscriptions                (Etapa 9)
└── ai_personas                       (Macro 2)

painel.*                              ← Módulo Painel Gerencial
├── fornecedores
├── instrumentos                      (contratos, obras, ARPs)
├── marcos                            (eventos do ciclo de execução)
├── regras_cadencia
├── alertas
└── diagnosticos_mensais

lex.*                                 ← Módulo LexArena (todos os sub-módulos)
├── processos                         (entidade-pai genérica de processo administrativo)
├── fi_etps                           (Fase Interna — ETP)
├── fi_trs                            (Fase Interna — TR)
├── fi_pesquisas_preco                (Fase Interna — pesquisa de preço)
├── disp_pregoes                      (Disputa — pregão)
├── disp_concorrencias                (Disputa — concorrência)
├── disp_dispensas                    (Disputa — dispensa)
├── disp_atas                         (Disputa — ata de registro de preços)
├── rec_impugnacoes                   (Recursos — impugnação ao edital)
├── rec_administrativos               (Recursos — recurso após decisão)
├── cont_minutas                      (Contratos — minuta de contrato)
├── cont_aditivos                     (Contratos — aditivo)
├── cont_repactuacoes                 (Contratos — repactuação)
├── exec_fiscalizacoes                (Execução — fiscalização)
├── exec_medicoes                     (Execução — medição)
├── exec_atestos                      (Execução — atesto)
└── exec_recebimentos                 (Execução — provisório/definitivo)
```

**Por quê schema único `lex.*` e não 5 schemas separados?** Porque dados se cruzam: Disputa lê TR da Fase Interna, Contrato lê resultado da Disputa, Execução lê cronograma do Contrato. Schema único facilita JOIN. O gating de venda é por **slug do produto**, não por schema.

---

## 2. Catálogo de produtos vendáveis

Cada produto é uma SKU independente, identificada por `slug` em `core.tenant_modulos`.

### 2.1. SKUs do MVP (Macro 1)

| Slug | Produto | Cobre |
|---|---|---|
| `PAINEL_GERENCIAL` | **Painel Gerencial** | Visão transversal, semáforo, gargalos, diagnóstico mensal |

### 2.2. SKUs do Macro 2 (LexArena)

| Slug | Produto | Cobre |
|---|---|---|
| `LEX_FASE_INTERNA` | **LexArena · Fase Interna** | ETP, TR, pesquisa de preço, mapa comparativo, autorização |
| `LEX_DISPUTA` | **LexArena · Disputa** | Pregão, concorrência, dispensa, inexigibilidade, ata |
| `LEX_RECURSOS` | **LexArena · Recursos** | Impugnações ao edital, recursos administrativos |
| `LEX_CONTRATOS` | **LexArena · Contratos** | Minutas, aditivos, repactuações, gestão de vigência |
| `LEX_EXECUCAO` | **LexArena · Execução** | Fiscalização, medições, atestos, recebimentos |

### 2.3. Pacotes comerciais (não vivem no banco — viram N linhas individuais)

Combos que viram **N linhas individuais** em `core.tenant_modulos` no momento da venda — facilitam a venda mas não complicam o gating SQL (Decisão 2 confirmada).

| Pacote | Conteúdo | Pitch |
|---|---|---|
| **LexArena Completo** | LEX_FASE_INTERNA + LEX_DISPUTA + LEX_RECURSOS + LEX_CONTRATOS + LEX_EXECUCAO | "Ciclo inteiro Lei 14.133" |
| **LexArena Pré-contrato** | LEX_FASE_INTERNA + LEX_DISPUTA + LEX_RECURSOS | "Da ideia até a assinatura" |
| **LexArena Pós-contrato** | LEX_CONTRATOS + LEX_EXECUCAO | "Da assinatura ao recebimento" |
| **SmartGov Suite** | PAINEL_GERENCIAL + LexArena Completo | "Tudo: gestão + jurídico" |

### 2.4. Espaço para SKUs futuras (Decisão 1: 5 sub-módulos OU MAIS)

A arquitetura permite adicionar produtos sem refactor:
- `INTEGRIDADE_PNTP` (Macro 2 fase J)
- `ESTRATEGIA_BSC` (Macro 2 fase J)
- Sub-módulos novos do LexArena conforme demanda (`LEX_PARECERES`, `LEX_PROCURADORIA`, etc.)
- Outros módulos a definir

---

## 3. Gating: como o sistema bloqueia o que não foi contratado

### 3.1. Tabela `core.tenant_modulos`

```
tenant_id  | modulo_slug          | status   | contracted_at | trial_ends_at | expires_at | override_until | override_reason
-----------+----------------------+----------+---------------+---------------+------------+----------------+------------------
crato      | PAINEL_GERENCIAL     | active   | 2026-05-01    | NULL          | 2027-05-01 | NULL           | NULL
crato      | LEX_FASE_INTERNA     | trial    | 2026-06-15    | 2026-06-29    | NULL       | NULL           | NULL
crato      | LEX_DISPUTA          | active   | 2026-07-01    | NULL          | 2027-07-01 | NULL           | NULL
juazeiro   | PAINEL_GERENCIAL     | suspended| 2026-08-01    | NULL          | NULL       | 2026-09-15     | "atraso pgto"
```

**Status possíveis:**
- `trial` — período de teste, expira em `trial_ends_at`
- `active` — contratado, válido até `expires_at`
- `suspended` — bloqueado (pgto pendente, decisão administrativa)
- `cancelled` — cancelado (sem volta automática)

### 3.2. Função `core.has_module(slug)` — coração do gating

```sql
CREATE OR REPLACE FUNCTION core.has_module(p_slug TEXT) RETURNS BOOLEAN AS $$
DECLARE
  v_row core.tenant_modulos%ROWTYPE;
  v_now TIMESTAMPTZ := now();
BEGIN
  -- Master da Expert sempre pode acessar tudo (parametrizável — Decisão 3)
  IF core.is_master() AND core.platform_config_bool('master_full_access') THEN
    RETURN TRUE;
  END IF;

  SELECT * INTO v_row
    FROM core.tenant_modulos
   WHERE tenant_id = core.get_tenant_id()
     AND modulo_slug = p_slug;

  IF NOT FOUND THEN RETURN FALSE; END IF;

  -- Override manual do Master (Decisão 3)
  IF v_row.override_until IS NOT NULL AND v_row.override_until > v_now THEN
    RETURN TRUE;
  END IF;

  -- Status active não-expirado
  IF v_row.status = 'active' AND (v_row.expires_at IS NULL OR v_row.expires_at > v_now) THEN
    RETURN TRUE;
  END IF;

  -- Trial não-expirado
  IF v_row.status = 'trial' AND v_row.trial_ends_at > v_now THEN
    RETURN TRUE;
  END IF;

  -- Período de graça pós-vencimento (parametrizável pelo Master)
  IF v_row.status = 'active' AND v_row.expires_at IS NOT NULL THEN
    DECLARE v_grace_days INTEGER := core.platform_config_int('grace_period_days');
    BEGIN
      IF v_row.expires_at + (v_grace_days || ' days')::INTERVAL > v_now THEN
        RETURN TRUE;
      END IF;
    END;
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
```

### 3.3. Tabela `core.platform_config` — Master parametriza (Decisão 3)

Master (Expert) configura comportamento global de bloqueio:

| Chave | Tipo | Default | O que controla |
|---|---|---|---|
| `master_full_access` | bool | `true` | Master enxerga todos os módulos de todos os tenants |
| `default_trial_days` | int | `14` | Duração padrão de trial novo |
| `grace_period_days` | int | `5` | Dias de tolerância após `expires_at` antes de bloquear |
| `auto_suspend_on_unpaid` | bool | `false` | Suspende automaticamente após `expires_at` + grace |
| `notify_before_expire_days` | int | `7` | Avisar usuário N dias antes de expirar |
| `block_message_html` | text | `<p>Módulo não contratado…</p>` | HTML mostrado na tela /upgrade |

Master tem tela `/master/configuracoes` para editar isso. Tudo auditado em `core.audit_log`.

### 3.4. Cascata de gating em três camadas

Quando o usuário acessa uma rota de módulo, o sistema verifica em três camadas:

1. **RLS no banco** — se o tenant não tem o módulo, query retorna zero linhas. Frontend lida com lista vazia (mostra "/upgrade").
2. **Sidebar dinâmica** — itens de menu de módulos não contratados nem aparecem. Tabela `core.tenant_modulos` é carregada uma vez ao logar.
3. **Roteamento defensivo** — se cliente colar URL direta de módulo não contratado, `<ModuleGuard slug="LEX_DISPUTA">` redireciona para `/upgrade?modulo=LEX_DISPUTA`.

---

# MACRO 1 — MVP (0% → 100%)

> **Objetivo:** entregar SmartGovernance com **Painel Gerencial** operacional para o piloto Crato.
> **Critério de fim:** Crato cadastra contratos manualmente, marcos são monitorados, alertas saem por push/email, relatório mensal é gerado em PDF e DOCX, Expert opera o sistema em produção.
> **LexArena fica para Macro 2 — não entra no MVP.**

## Etapa 1 — Foundation: repositório próprio fora do govstack (0% → 5%)

**Objetivo:** SmartGovernance ganha vida própria.

| # | Subetapa | Detalhe | Status |
|---|---|---|---|
| 1.1 | Decidir nome do repositório | `SmartGovernance` (em narcisolcf, depois move para Org Expert) | ✅ |
| 1.2 | Criar conta GitHub Org Expert | Adiar até primeira venda — usar `narcisolcf` por enquanto | ⏳ |
| 1.3 | Criar repositório novo | https://github.com/narcisolcf/SmartGovernance.git | ✅ |
| 1.4 | Mover código local | Pasta atual em `arquivados/SmartGovernance/`; mover para fora do govstack | ⏳ |
| 1.5 | `git init` + push inicial | `git init && git add . && git commit && git push` | ⏳ |
| 1.6 | Confirmar single-app | Manter `package.json` single-app na raiz; remover resíduos do experimento monorepo (`apps/`, `packages/`, `pnpm-workspace.yaml`, `tsconfig.base.json`) | ⏳ |
| 1.7 | Configurar Vercel | Projeto novo apontando para o repo, env vars vazias | ⏳ |
| 1.8 | CI básico | `.github/workflows/ci.yml` — typecheck + build em cada PR | ✅ (criado, ajustar para single-app) |
| 1.9 | README atualizado | Versão final descrevendo plataforma + módulos vendáveis | ⏳ |
| 1.10 | CONVENTIONS.md | ✅ criado | ✅ |

**Tempo estimado:** 2-3 dias.
**Saída:** repo no GitHub, deploy Vercel verde com tela de boas-vindas em mock.

---

## Etapa 2 — Backend: Supabase com schemas + gating (5% → 14%)

**Objetivo:** banco com `core`, `painel` e `lex` (schemas vazios para futuro), RLS, função `core.has_module()`.

| # | Subetapa | Detalhe |
|---|---|---|
| 2.1 | Configurar env vars no Vercel | URL + anon key do Supabase já criado |
| 2.2 | Migration `001_init_core.sql` | Schemas `core`, `painel`, `lex`. Tabelas `core.tenants`, `core.users`, `core.organizations`, `core.agents`, `core.audit_log` |
| 2.3 | Migration `002_helpers_e_gating.sql` | Funções `core.get_tenant_id`, `core.get_user_id`, `core.is_master`, `core.has_role`, `core.has_module`, `core.set_updated_at`, `core.platform_config_*`. Tabela `core.platform_config` com seeds (Decisão 3) |
| 2.4 | Migration `003_init_painel.sql` | Tabelas do Painel Gerencial: `painel.fornecedores`, `painel.instrumentos`, `painel.marcos`, `painel.regras_cadencia`, `painel.alertas`, `painel.diagnosticos_mensais` |
| 2.5 | Migration `004_init_tenant_modulos.sql` | Tabela `core.tenant_modulos` + ENUMs de status |
| 2.6 | RLS em todas as tabelas | `tenant_id = core.get_tenant_id()` + `core.has_module('PAINEL_GERENCIAL')` para tabelas de `painel.*` |
| 2.7 | Migration `005_seeds_dev.sql` | Tenant Crato + 1 secretaria + 1 user Master (Narciso) + linha em `tenant_modulos` para `PAINEL_GERENCIAL` em modo trial |
| 2.8 | Gerar tipos TS | `supabase gen types typescript` → `src/shared/lib/supabase/types.ts` |
| 2.9 | Cliente Supabase | `src/shared/lib/supabase/client.ts` |

**Tempo estimado:** 5-7 dias.
**Saída:** banco completo, RLS ativa, gating funcionando, cliente front conectado.

---

## Etapa 3 — Auth + Auth Provider (14% → 22%)

**Objetivo:** Master loga e é reconhecido com seus módulos contratados.

| # | Subetapa | Detalhe |
|---|---|---|
| 3.1 | `<AuthProvider>` em `main.tsx` | Supabase Auth |
| 3.2 | Hook `useAuth` | Sessão, signIn, signOut |
| 3.3 | Hook `useUser` real | Substitui mock; AbortController obrigatório |
| 3.4 | Hook `useUserModules` | Carrega lista de módulos contratados ao logar; cache 1h |
| 3.5 | `<AuthGuard>` | Redireciona não-logado para `/login` |
| 3.6 | `<RoleGuard role="...">` | Bloqueia rota por papel |
| 3.7 | `<ModuleGuard slug="...">` | Bloqueia rota se módulo não contratado; redireciona `/upgrade?modulo=X` |
| 3.8 | Tela `/login` | Importar HTML do designer (`Tela_de_Login_Sucesso.html`); converter para TSX |
| 3.9 | Tela `/forgot-password` | Reset via email |
| 3.10 | Tela `/welcome` | Já existe; agora consome user real e mostra módulos contratados |
| 3.11 | Trigger `core.handle_new_user` | Cria perfil em `core.users` quando usuário entra via Auth |

**Tempo estimado:** 5-6 dias.
**Saída:** login real funcionando, gating de módulo verificável.

---

## Etapa 4 — Shell: layout, sidebar dinâmica, multi-tenant (22% → 30%)

**Objetivo:** estrutura de navegação que se adapta a quem está logado.

| # | Subetapa | Detalhe |
|---|---|---|
| 4.1 | `<AppLayout>` | Sidebar + TopBar + main + BottomNav (mobile) |
| 4.2 | Sidebar dinâmica | Itens de menu vêm de `useUserModules()` — só mostra o contratado |
| 4.3 | BottomNav adaptativa | Mobile-first; itens conforme módulos |
| 4.4 | TopBar real | User, notificações, tenant atual, busca global |
| 4.5 | `<TenantSwitcher>` | Para Master que atende múltiplos tenants |
| 4.6 | Hook `useTenant` | Estado global Zustand, invalida cache TanStack ao trocar |
| 4.7 | Tela `/modules` (ModuleSelector) | Após login, se tenant tem múltiplos módulos contratados, escolhe qual abrir primeiro |
| 4.8 | Tela `/upgrade` | CTA quando módulo não contratado: pitch comercial + botão "falar com a Expert" |
| 4.9 | Telas de erro | 403, 404 com UX consistente |

**Tempo estimado:** 4-5 dias.
**Saída:** shell pronto; cliente vê só o que comprou.

---

## Etapa 5 — Cadastros base + Configurações Master (30% → 44%)

**Objetivo:** alimentar o sistema com dados-base + Master configura gating.

| # | Subetapa | Detalhe |
|---|---|---|
| 5.1 | CRUD `/admin/tenants` (Master) | Cadastro de novo município |
| 5.2 | CRUD `/admin/tenant-modulos` (Master) | Master associa módulos a tenants — é aqui que vende. Trial, ativação, suspensão, override (Decisão 3) |
| 5.3 | Tela `/master/configuracoes` | Master edita `core.platform_config` (defaults globais de gating) |
| 5.4 | CRUD `/secretarias` | Departamentos do tenant |
| 5.5 | CRUD `/painel/fornecedores` | CNPJ, razão social, contato |
| 5.6 | CRUD `/painel/regras-cadencia` | Por departamento + tipo_marco |
| 5.7 | CRUD `/usuarios` (Master + Admin Tenant) | Convidar, atribuir papel |
| 5.8 | Componentes reusáveis | `<DataTable>`, `<FormDialog>`, `<ConfirmDialog>` em `src/shared/ui/` |
| 5.9 | Validação Zod | Schema único front+TS |

**Tempo estimado:** 9-12 dias.
**Saída:** Master cadastra Crato + secretarias + fornecedores + configura gating; pronto para criar contratos.

---

## Etapa 6 — Painel Gerencial: Instrumentos e Marcos (44% → 60%)

**Objetivo:** coração do produto.

| # | Subetapa | Detalhe |
|---|---|---|
| 6.1 | Lista `/painel/instrumentos` | Filtros: secretaria, tipo, status, busca |
| 6.2 | Cadastro `/painel/instrumentos/novo` | Form completo |
| 6.3 | Edição `/painel/instrumentos/:id/editar` | |
| 6.4 | Detalhe `/painel/instrumentos/:id` | Header + linha do tempo de marcos |
| 6.5 | `<TimelineMarcos>` | Componente vertical com estado visual por marco |
| 6.6 | Modal "Registrar marco realizado" | Data, observação, anexo |
| 6.7 | Cadeia automática de marcos | Ao criar instrumento, popular marcos previstos pelo tipo |
| 6.8 | Histórico via `core.audit_log` | Trigger automático |

**Tempo estimado:** 10-14 dias.
**Saída:** Crato cadastra 5 contratos reais e registra marcos.

---

## Etapa 7 — Motor de Semáforo (60% → 70%)

| # | Subetapa | Detalhe |
|---|---|---|
| 7.1 | Função SQL `painel.calcular_estado_marco()` | Lógica pura: data_prevista + tolerância vs hoje |
| 7.2 | View `painel.v_instrumentos_dashboard` | Pior estado de marcos abertos |
| 7.3 | Edge Function `painel-semaforo` | Recalcula estados |
| 7.4 | Cron diário | 06:00 BRT |
| 7.5 | Detecção de mudança | Insere em `painel.alertas` quando muda verde→amarelo ou amarelo→vermelho |
| 7.6 | Recalculo on-demand | Botão para Master |

**Tempo estimado:** 5-7 dias.
**Saída:** estados verde/amarelo/vermelho automáticos.

---

## Etapa 8 — Painel e Alertas com dados reais (70% → 78%)

| # | Subetapa | Detalhe |
|---|---|---|
| 8.1 | `/painel` (dashboard) real | Substitui mock por queries reais |
| 8.2 | KPIs reais | Instrumentos ativos, contratos vigentes, gargalos críticos, valor total |
| 8.3 | Donuts de fluxo | % verde/amarelo/vermelho |
| 8.4 | Volume de processos | Marcos registrados últimos 7 dias |
| 8.5 | Lista de obras | Cards filtráveis |
| 8.6 | `/painel/alertas` | Fila por severidade + idade |
| 8.7 | "Marcar como ciente" | Estado, sem mexer em data_realizada |
| 8.8 | Badge de alerta novo | Sidebar + ícone pulsante |

**Tempo estimado:** 5-7 dias.

---

## Etapa 9 — Notificações Push + Email (78% → 86%)

| # | Subetapa | Detalhe |
|---|---|---|
| 9.1 | Gerar par VAPID | `npx web-push generate-vapid-keys` |
| 9.2 | Tabela `core.push_subscriptions` | endpoint, p256dh, auth, user_id |
| 9.3 | Service Worker registra subscription | |
| 9.4 | `src/shared/lib/platform/notifications.ts` | Adapter Web Push hoje, Capacitor amanhã |
| 9.5 | Edge Function `painel-notify-push` | Dispara para subscriptions |
| 9.6 | Email fallback (Resend) | |
| 9.7 | Tela `/perfil` | Preferências de canal |
| 9.8 | Teste iPhone iOS 16.4+ | PWA instalado, push funcional |

**Tempo estimado:** 5-7 dias.

---

## Etapa 10 — Diagnóstico Mensal PDF + DOCX (86% → 95%)

| # | Subetapa | Detalhe |
|---|---|---|
| 10.1 | Tela `/painel/diagnostico/novo` | Master seleciona mês + secretaria |
| 10.2 | Edge Function `painel-gerar-diagnostico-pdf` | pdfkit ou serviço externo |
| 10.3 | Edge Function `painel-gerar-diagnostico-docx` | lib `docx` |
| 10.4 | Layout fixo | Capa, sumário, matriz, comparativo, recomendações, maturidade |
| 10.5 | Storage bucket `diagnosticos` | Path `{tenant}/{secretaria}/{ano-mes}.{pdf,docx}` |
| 10.6 | Tela `/painel/diagnostico` (lista) | Histórico com signed URL |
| 10.7 | Recomendações editáveis | Master escreve durante devolutiva |
| 10.8 | Indicadores de maturidade | Rubrica qualitativa |

**Tempo estimado:** 7-10 dias.

---

## Etapa 11 — Hardening + Go-live Crato (95% → 100%)

| # | Subetapa | Detalhe |
|---|---|---|
| 11.1 | Auditoria RLS completa | Toda policy testada |
| 11.2 | Testes E2E críticos | Playwright: login, instrumento, marco, alerta, diagnóstico |
| 11.3 | Sentry integrado | Front + Edge Functions |
| 11.4 | Ícones PWA reais | 192/512 do logo |
| 11.5 | Domínio + SSL | `smartgovernance.com.br` |
| 11.6 | **Upgrade Supabase Pro** | $25/mês — antes do go-live |
| 11.7 | Onboarding Crato | Tenant + 5 secretarias + 5 fornecedores + 10 contratos |
| 11.8 | Treinamento Expert | Equipe interna usa antes do cliente |
| 11.9 | Smoke test produção | Checklist 30 itens |
| 11.10 | Go-live | Crato recebe credenciais |

**Tempo estimado:** 5-7 dias.
**Saída:** **MVP em produção rodando para Crato.**

---

## Resumo Macro 1

| Etapa | Faixa | Tempo | Output |
|---|---|---|---|
| 1. Foundation | 0% → 5% | 2-3 dias | Repo + Vercel + CI |
| 2. Backend + Gating | 5% → 14% | 5-7 dias | Schema + RLS + has_module |
| 3. Auth + ModuleGuard | 14% → 22% | 5-6 dias | Login + módulos visíveis |
| 4. Shell | 22% → 30% | 4-5 dias | Sidebar dinâmica |
| 5. Cadastros + Master | 30% → 44% | 9-12 dias | CRUDs + parametrização gating |
| 6. Instrumentos | 44% → 60% | 10-14 dias | Coração do produto |
| 7. Semáforo | 60% → 70% | 5-7 dias | Estados automáticos |
| 8. Painel | 70% → 78% | 5-7 dias | Dashboard real |
| 9. Notificações | 78% → 86% | 5-7 dias | Push + email |
| 10. Diagnóstico | 86% → 95% | 7-10 dias | PDF + DOCX |
| 11. Go-live | 95% → 100% | 5-7 dias | **Produção Crato** |

**Total Macro 1:** 62 a 85 dias úteis (≈ 12 a 17 semanas).
**Solo + consultoria:** 20-24 semanas realistas.

---

# MACRO 2 — LexArena, expansão e venda

> **Objetivo:** após MVP estabilizado, entregar os 5 sub-módulos do LexArena, integrar PNCP, criar infra de IA com personas, expandir para múltiplos clientes, preparar venda.

## Fase A — Integração PNCP (após MVP)

| # | Item |
|---|---|
| A.1 | Edge Function `pncp-proxy` (porta de `pncpValidation.ts` do LexArenaHub antigo) |
| A.2 | Tabela `painel.pncp_sync_log` |
| A.3 | Tela `/painel/instrumentos/importar-pncp` |
| A.4 | Sync periódico de status |

**Tempo estimado:** 14-21 dias.

---

## Fase B — Infra de IA com Personas

| # | Item |
|---|---|
| B.1 | Migration `core.ai_personas` + `core.ai_persona_invocations` |
| B.2 | Edge Function `ai-proxy` com `persona_slug` |
| B.3 | Persona "Auditor de Fluxo" (Painel Gerencial) |
| B.4 | Persona "Sintetizador de Diagnóstico" |
| B.5 | Embeddings + pgvector |
| B.6 | Tela admin de personas |
| B.7 | Auditoria de custo |

**Tempo estimado:** 21-28 dias.

---

## Fase C — LexArena · Fase Interna

**SKU:** `LEX_FASE_INTERNA`

| # | Item |
|---|---|
| C.1 | Migration `006_init_lex.sql` — schema `lex` + tabela `lex.processos` |
| C.2 | Migration `007_lex_fase_interna.sql` — `lex.fi_etps`, `lex.fi_trs`, `lex.fi_pesquisas_preco` |
| C.3 | RLS verificando `core.has_module('LEX_FASE_INTERNA')` |
| C.4 | Telas em `src/modules/lex/fase-interna/pages/`: ETP, TR, Pesquisa de Preço, Mapa Comparativo |
| C.5 | Persona "Redator de TR" (depende da Fase B) |
| C.6 | Geração de TR em DOCX |

**Tempo estimado:** 21-28 dias.

---

## Fase D — LexArena · Disputa

**SKU:** `LEX_DISPUTA`

| # | Item |
|---|---|
| D.1 | Migration `008_lex_disputa.sql` — pregão, concorrência, dispensa, atas |
| D.2 | Telas correspondentes |
| D.3 | Persona "Pareceres de Habilitação" |
| D.4 | Linha do tempo do certame |

**Tempo estimado:** 21-28 dias.

---

## Fase E — LexArena · Recursos

**SKU:** `LEX_RECURSOS`

| # | Item |
|---|---|
| E.1 | Migration `009_lex_recursos.sql` |
| E.2 | Telas de impugnação e recurso administrativo |
| E.3 | Persona "Redator de Decisão" |
| E.4 | Geração de minuta de decisão |

**Tempo estimado:** 14-21 dias.

---

## Fase F — LexArena · Contratos

**SKU:** `LEX_CONTRATOS`

| # | Item |
|---|---|
| F.1 | Migration `010_lex_contratos.sql` |
| F.2 | Telas de minuta, aditivo, repactuação |
| F.3 | Integração com `painel.instrumentos` (mesmo dado, ângulos diferentes) |
| F.4 | Persona "Redator de Aditivo" |

**Tempo estimado:** 21-28 dias.

---

## Fase G — LexArena · Execução

**SKU:** `LEX_EXECUCAO`

| # | Item |
|---|---|
| G.1 | Migration `011_lex_execucao.sql` |
| G.2 | Telas operacionais (fiscal de contrato registra, anexa, atesta) |
| G.3 | Integração com `painel.marcos` — operação aqui, visão gerencial no Painel |
| G.4 | Persona "Parecer Técnico" |

**Tempo estimado:** 21-28 dias.

---

## Fase H — Cross-tenant e expansão comercial

| # | Item |
|---|---|
| H.1 | `/master/comparativo` cross-tenant |
| H.2 | Benchmark de tempo médio entre municípios |
| H.3 | Importação CSV em lote |
| H.4 | Onboarding 2º município |

**Tempo estimado:** 14-21 dias.

---

## Fase I — Capacitor (App nativo)

| # | Item |
|---|---|
| I.1 | Setup Capacitor sobre o mesmo código |
| I.2 | Apple Developer ($99/ano) + Google Play ($25 lifetime) |
| I.3 | Adapter `notifications.ts` Capacitor |
| I.4 | Adapter `biometrics.ts` Face ID/Touch ID |
| I.5 | Submissão App Store + Google Play |

**Tempo estimado:** 21-30 dias.
**Quando:** 3+ clientes ativos.

---

## Fase J — Módulos novos da plataforma (Decisão 1: e mais depois)

Cada módulo é uma SKU vendável no mesmo padrão:

- `INTEGRIDADE_PNTP` — conformidade PNTP, selo Atricon
- `ESTRATEGIA_BSC` — BSC municipal, indicadores PPA, ODS
- Outros conforme demanda (LRF, controle interno, ouvidoria, etc.)

**Tempo estimado por módulo:** 30-60 dias.

---

## Fase K — Marca, comercial e preparação para venda

| # | Item |
|---|---|
| K.1 | INPI marca SmartGovernance (~24 meses para concessão) |
| K.2 | INPI marca LexArena (e cada sub-módulo se quiser proteger nome) |
| K.3 | Material comercial (deck, vídeo demo, landing) |
| K.4 | Pipeline 5+ municípios |
| K.5 | ARR documentada |
| K.6 | Auditoria contábil |
| K.7 | Reorganização societária Expert holding |
| K.8 | Cláusula de cessão em todos contratos |
| K.9 | RUNBOOK.md operacional |
| K.10 | Decisão: vender produto, vender empresa, ou continuar |

**Tempo estimado:** transversal — começa cedo, finaliza no momento da decisão.

---

## Resumo Macro 2

| Fase | Foco | Tempo | Quando |
|---|---|---|---|
| A | PNCP | 14-21 dias | Após 2-3 ciclos MVP |
| B | IA Personas (infra) | 21-28 dias | Após MVP estável |
| C | LexArena · Fase Interna | 21-28 dias | Após Fase B |
| D | LexArena · Disputa | 21-28 dias | Após C |
| E | LexArena · Recursos | 14-21 dias | Após D |
| F | LexArena · Contratos | 21-28 dias | Após E |
| G | LexArena · Execução | 21-28 dias | Após F |
| H | Cross-tenant | 14-21 dias | Quando 2º cliente entrar |
| I | Capacitor | 21-30 dias | Quando 3+ clientes |
| J | Novos módulos | 30-60 dias cada | Conforme demanda |
| K | Marca + venda | Transversal | Inicia já |

---

# Marcos de checkpoint

| Marco | Quando |
|---|---|
| 🎯 Repo no GitHub público | Fim Etapa 1 |
| 🎯 Schema com gating funcionando | Fim Etapa 2 |
| 🎯 Login real + sidebar dinâmica | Fim Etapa 4 |
| 🎯 Primeiro contrato cadastrado | Fim Etapa 6 |
| 🎯 Primeiro alerta automático | Fim Etapa 7 |
| 🎯 Primeiro relatório PDF | Fim Etapa 10 |
| 🎯 **MVP no ar para Crato** | Fim Etapa 11 |
| 🎯 LexArena · primeira venda | Fim Macro 2 fase C |
| 🎯 LexArena Completo | Fim Macro 2 fase G |
| 🎯 Segundo município contratado | Macro 2 fase H |
| 🎯 App nas lojas | Macro 2 fase I |
| 🎯 Marca SmartGovernance concedida INPI | ~24 meses após pedido |
| 🎯 5+ municípios pagantes | Macro 2 fase K |

---

# Disciplina de execução (resumo)

Detalhe completo em [`CONVENTIONS.md`](./CONVENTIONS.md). Em uma página:

1. Email git: `narcisolcf@gmail.com` em todos os commits.
2. Branches: `feat/`, `fix/`, `chore/`, `refactor/`, `docs/`, `style/`. Nunca commit direto na `main`.
3. Migrations imutáveis após mergeadas.
4. RLS obrigatório em toda tabela com tenant.
5. Helpers SQL sempre em `core.*`, nunca em `public.*`.
6. AbortController em todo `useEffect` Supabase.
7. Substituição completa: refactor deleta o antigo na mesma PR.
8. Plano antes de código: arquivo só nasce na branch da etapa que o introduz.
9. Dívidas técnicas em `DIVIDAS-TECNICAS.md`.
10. Relatório de navegação a partir da Etapa 11.

---

# Decisões já tomadas (Maio/2026)

- ✅ App único (não monorepo) — Caminho A
- ✅ Repo: https://github.com/narcisolcf/SmartGovernance.git (mover para Org Expert depois)
- ✅ Nome do app pai: SmartGovernance
- ✅ Módulos: Painel Gerencial + LexArena (5 sub-módulos)
- ✅ **Decisão 1**: Granularidade de venda em 5 sub-módulos do LexArena (E MAIS futuramente)
- ✅ **Decisão 2**: Pacotes comerciais = N linhas individuais em `core.tenant_modulos`. Mesmo banco de dados.
- ✅ **Decisão 3**: Bloqueio parametrizável pelo Master via `core.platform_config` (defaults globais) + override por tenant em `core.tenant_modulos`
- ✅ Nome "Painel Gerencial" definitivo
- ✅ Stack: Vite 6 + React 18 + Tailwind 3 + Supabase

# Decisões pendentes

- [ ] Domínio principal (`smartgovernance.com.br`?)
- [ ] Cartão de crédito para Supabase Pro (PJ Expert ou pessoal)
- [ ] Logo final (existe ou precisa criar?)
- [ ] Política de senha mínima
- [ ] Idioma fallback (pt-BR confirmado, en-US como roadmap?)
- [ ] Email transacional: Resend ($20/mês) ou SMTP Supabase (grátis, limitado)
- [ ] Provider de IA da Macro 2 fase B: Anthropic (recomendado), OpenAI, ou ambos?

---

*Documento mantido por Expert Assessoria e Consultoria. Dr. Narciso Lopes da Costa Filho — OAB/CE 26.050.*
