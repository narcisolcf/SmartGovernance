# SETUP-EXTERNO — Ações que precisam ser feitas por você

> Este arquivo lista o que **só você (Narciso)** consegue fazer, porque envolve criar contas, registrar serviços externos, fazer login com seus dados pessoais, ou gastar dinheiro. O agente IA não tem acesso para isso.
>
> Marque cada item como `[x]` quando concluir. Atualize este arquivo no mesmo PR que dependa do item.

---

## 0. Pré-requisitos locais (no seu Mac)

- [ ] **Node.js 20 ou superior** instalado (`node --version`). Se não tiver, baixar em [nodejs.org](https://nodejs.org/) (versão LTS).
- [ ] **pnpm 9 ou superior** instalado:
  ```bash
  npm install -g pnpm
  pnpm --version
  ```
- [ ] **Git configurado com email correto**:
  ```bash
  git config --global user.email "narcisolcf@gmail.com"
  git config --global user.name "Narciso Lopes da Costa Filho"
  ```

---

## 1. GitHub

- [ ] **Criar GitHub Organization da Expert** (NÃO usar conta pessoal — preparação para venda futura)
  - Acesse: https://github.com/organizations/new
  - Plano: Free (suficiente até ter colaboradores externos)
  - Nome sugerido: `expert-assessoria` ou `expert-tech`
  - Logo: usar logo da Expert

- [ ] **Criar repositório novo** dentro da organização
  - Nome: `smartgovernance`
  - Visibilidade: **Private** (até decidir abrir para o mundo)
  - Inicializar **vazio** (sem README, sem .gitignore — vamos pushar do local)

- [ ] **Push do código**:
  ```bash
  cd /Users/narcisofilho/Applications/govstack/arquivados/SmartGovernance
  git init
  git branch -M main
  git add .
  git commit -m "chore: bootstrap inicial do super-app SmartGovernance"
  git remote add origin git@github.com:expert-assessoria/smartgovernance.git
  git push -u origin main
  ```

- [ ] **Configurar branch protection** em `main`:
  - Settings → Branches → Add rule
  - Require pull request before merging
  - Require status checks (CI) to pass

- [ ] **Mover a pasta** de `arquivados/SmartGovernance/` para fora do govstack
  - Pode mover para `/Users/narcisofilho/Applications/Projetos/smartgovernance/`
  - Depois deletar `arquivados/SmartGovernance/` no govstack
  - Importante: faça isso **depois** do `git init` + `push`, ou refaça com a pasta no novo local

---

## 2. Supabase

- [ ] **Criar projeto Supabase novo** (próprio do SmartGovernance, não compartilhar com govstack)
  - Acesse: https://supabase.com/dashboard
  - Organization: criar nova "Expert Assessoria" se ainda não tiver
  - Project name: `smartgovernance`
  - Database password: gerar forte e guardar em gerenciador de senhas
  - Region: **South America (São Paulo)** (latência menor para usuários BR)
  - Pricing plan: **Free** inicialmente (upgrade para Pro só antes do go-live na Etapa 11)

- [ ] **Anotar credenciais**:
  - `Project URL` (algo como `https://xxxxxxxxxxxx.supabase.co`)
  - `anon public key`
  - `service_role key` (secreta — NUNCA no front)
  - `JWT secret`

- [ ] **Criar `.env.local` em `apps/fluxo/`**:
  ```bash
  cp .env.example apps/fluxo/.env.local
  # editar apps/fluxo/.env.local com URL e anon key
  ```

- [ ] **Não commitar** `.env.local`. Conferir que está no `.gitignore`.

- [ ] **Instalar Supabase CLI** (para Etapa 2 — migrations):
  ```bash
  brew install supabase/tap/supabase
  supabase --version
  ```

- [ ] **Login e link com o projeto**:
  ```bash
  supabase login
  supabase link --project-ref SEU_PROJECT_REF
  ```

---

## 3. Vercel

- [ ] **Criar Team** (nível organização, gratuito)
  - Acesse: https://vercel.com/teams/create
  - Nome: `expert-assessoria`

- [ ] **Importar projeto do GitHub**:
  - Add New → Project
  - Selecionar `expert-assessoria/smartgovernance`
  - Framework Preset: Vite (auto-detect)
  - Root Directory: `apps/fluxo`
  - Build Command: `cd ../.. && pnpm install && pnpm build:fluxo`
  - Output Directory: `dist`
  - Install Command: `pnpm install` (no root)

- [ ] **Configurar variáveis de ambiente** na Vercel:
  - `VITE_SUPABASE_URL` = (do Supabase)
  - `VITE_SUPABASE_ANON_KEY` = (do Supabase)
  - Aplicar para Preview, Development e Production

- [ ] **Confirmar primeiro deploy verde** (vai dar erro de build sem env? não — só vai mostrar tela de boas-vindas com mock).

---

## 4. Domínio (Etapa 11)

- [ ] **Pesquisar disponibilidade** de `smartgovernance.com.br` no [registro.br](https://registro.br/)
- [ ] **Registrar** se disponível (~R$ 40/ano)
- [ ] **Apontar DNS para Vercel** quando chegar a Etapa 11

---

## 5. Marca / INPI

- [ ] **Pesquisar disponibilidade** da marca "SmartGovernance" no [busca.inpi.gov.br](https://busca.inpi.gov.br/)
- [ ] **Iniciar pedido de registro** (~R$ 355 por classe + R$ 745 quinquênio)
  - Classes sugeridas: 9 (software), 42 (serviços de tecnologia)
- [ ] **Repetir** para "Arena" / "Lex Arena" se for manter
- [ ] Acompanhar até concessão (~24 meses)

---

## 6. Anthropic (Macro 2 fase B)

- [ ] **Criar conta organizacional** na Anthropic (PJ Expert)
- [ ] **Configurar limite de gasto** (importante!)
- [ ] **Gerar API key** dedicada para o SmartGovernance
- [ ] **Salvar como secret no Supabase**:
  ```bash
  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
  ```

---

## 7. Sentry (Etapa 11)

- [ ] **Criar conta** (Free tier suficiente para começar)
- [ ] **Criar projeto** `smartgovernance-fluxo`
- [ ] **Anotar DSN** e adicionar em variável `VITE_SENTRY_DSN`

---

## 8. Email transacional (Etapa 9)

- [ ] **Decidir provider**: Resend (recomendado, $20/mês) ou SMTP do Supabase (gratuito mas limitado)
- [ ] Se Resend: criar conta, verificar domínio, gerar API key
- [ ] Configurar como secret no Supabase

---

## 9. Push notifications — VAPID (Etapa 9)

- [ ] **Gerar par VAPID** localmente:
  ```bash
  npx web-push generate-vapid-keys
  ```
- [ ] **Salvar privada** como secret no Supabase
- [ ] **Salvar pública** em `VITE_VAPID_PUBLIC_KEY` na Vercel

---

## 10. Apple Developer (Macro 2 fase E — só quando for fazer Capacitor)

- [ ] **Criar Apple Developer Account** ($99/ano)
- [ ] **Bundle ID**: `br.com.smartgovernance.fluxo` (já reservado)
- [ ] App Store Connect setup

---

## 11. Conta corrente / cartão para pagar tudo

- [ ] **Cartão de crédito PJ da Expert** (ou pessoal seu) cadastrado em:
  - Supabase (para upgrade Pro = $25/mês na Etapa 11)
  - Vercel (free tier resolve até ter tráfego sério)
  - Anthropic (com limite de gasto)
  - Resend (se escolhido)
  - Apple Developer (Macro 2)
  - Registro.br (anual)
  - INPI (eventos discretos)

**Custo mensal estimado para começar Macro 1 / Etapa 11 (go-live):**
- Supabase Pro: $25
- Vercel: $0 (free)
- Sentry: $0 (free tier)
- Email: $20 (Resend) ou $0 (Supabase SMTP)
- Domínio: ~R$ 4/mês (anualizado)
- **Total: ~$45/mês ≈ R$ 230/mês**

Vs ticket de R$ 9.000/secretaria/mês × 5 = R$ 45.000 da Crato. Margem confortável.

---

## Status de execução

Marque as Etapas do `PLANO.md` que dependem deste arquivo:

- **Etapa 1 (Foundation)** depende de: §0, §1.1-§1.2-§1.3 (criar GitHub Org + repo + push)
- **Etapa 2 (Backend)** depende de: §2 (criar projeto Supabase)
- **Etapa 11 (Go-live)** depende de: §3 final, §4, §6 final, §7, §8, §11 (upgrade Pro)
- **Macro 2 fase B (Personas IA)** depende de: §6 (Anthropic)
- **Macro 2 fase E (Capacitor)** depende de: §10 (Apple Developer)

---

*Quando todos os itens da §1 e §2 estiverem `[x]`, avise o agente IA — a Etapa 1 do PLANO.md está oficialmente concluída e a Etapa 2 pode começar.*
