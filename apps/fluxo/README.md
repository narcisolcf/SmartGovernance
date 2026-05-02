# SmartGovernance

Plataforma de governança de processos para o Poder Público.
Módulo Fluxo · MVP em desenvolvimento.

---

## Como rodar este projeto

### 1. Pré-requisitos

- **Node.js 20+** instalado (você pode verificar com `node --version`)
- **npm** (vem com o Node)

Se não tiver Node, baixa em [nodejs.org](https://nodejs.org/) (versão LTS).

### 2. Instalar dependências

Abre o terminal nesta pasta (`smartgovernance/`) e roda:

```bash
npm install
```

Demora uns 30-60 segundos na primeira vez.

### 3. Rodar em modo desenvolvimento

```bash
npm run dev
```

O Vite vai subir um servidor local. Você verá algo como:

```
➜  Local:   http://localhost:5173/
```

Abre no navegador. Pronto — a tela de boas-vindas está rodando.

### 4. Testar no iPhone (no mesmo Wi-Fi)

O Vite mostra também um endereço de rede local (algo como `http://192.168.x.x:5173/`).
Abre esse endereço no Safari do iPhone para ver a versão mobile-first. Para testar a
instalação como PWA, use "Compartilhar → Adicionar à Tela de Início".

---

## Estrutura do projeto

```
smartgovernance/
├── package.json
├── vite.config.ts            # Configuração do Vite + plugin PWA
├── tailwind.config.ts        # Tokens de design da marca
├── tsconfig.json
├── index.html                # Importa Inter + Space Grotesk via Google Fonts
├── public/
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   └── icons/                # Ícones do PWA (placeholders por enquanto)
└── src/
    ├── main.tsx              # Entry point
    ├── App.tsx               # Rotas
    ├── index.css             # Tailwind + estilos globais
    ├── pages/
    │   └── Welcome.tsx       # Tela de boas-vindas
    ├── components/
    │   ├── Brand.tsx         # Logo + nome
    │   ├── UserBadge.tsx     # Avatar + sessão
    │   ├── HoloOrb.tsx       # Ilustração central animada
    │   ├── MetricCard.tsx    # Card de KPI
    │   └── TrendBadge.tsx    # Badge de tendência (▲/▼)
    ├── hooks/
    │   ├── useUser.ts        # Mock — substitui por Supabase depois
    │   └── useDashboardSummary.ts
    └── lib/
        ├── types.ts          # Tipos do domínio
        └── mockData.ts       # Dados de exemplo
```

---

## O que está pronto e o que falta

### Pronto

- Estrutura inicial do projeto (Vite + React + TypeScript + Tailwind)
- Tokens de design da marca SmartGovernance (cores, fontes, gradientes)
- Configuração de PWA com manifest e ícones
- Tela `/welcome` totalmente funcional, **mobile-first** com responsividade até desktop
- Componentes reutilizáveis: `Brand`, `UserBadge`, `HoloOrb`, `MetricCard`, `TrendBadge`
- Hooks (`useUser`, `useDashboardSummary`) com interface pronta para Supabase

### Pendente (próximas iterações)

- Tela `/login` (acesso institucional)
- Tela `/painel` (dashboard executivo)
- Tela `/instrumentos` e `/instrumentos/:id` (CRUD + linha do tempo)
- Tela `/alertas` (fila de pendências)
- Tela `/diagnostico` (gerador de relatório mensal)
- Conexão real com Supabase (substituir mocks pelos hooks Supabase reais)
- Edge Functions com motor de semáforo
- Ícones PNG do PWA (192×192 e 512×512) — hoje são placeholders

---

## Stack técnica

| Camada | Tecnologia |
|---|---|
| Build | Vite 6 + TypeScript |
| UI | React 18 + Tailwind 3 |
| Roteamento | React Router 6 |
| PWA | vite-plugin-pwa (Workbox) |
| Tipografia | Inter + Space Grotesk (Google Fonts) |

Backend planejado (a integrar): Supabase (Postgres + Auth + RLS + Edge Functions).

---

## Tokens de design

Todas as cores e fontes estão centralizadas em `tailwind.config.ts`. Usa-se:

- `bg-midnight` — fundo principal (#080F21)
- `text-cyan-400` / `text-cyan-200` — accent ciano
- `text-violet-400` — accent violeta
- `bg-brand-gradient` — gradiente ciano→violeta
- `font-display` — Space Grotesk (títulos)
- `font-sans` — Inter (corpo)

Quando precisar mudar a paleta da marca, edite **apenas** `tailwind.config.ts`.
Todos os componentes seguem.

---

*Projeto desenvolvido pela Expert Assessoria e Consultoria.*
*Dr. Narciso Lopes da Costa Filho — OAB/CE 26.050.*
