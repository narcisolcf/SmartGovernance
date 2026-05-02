# SmartGovernance — Convenções de Execução

> **Documento INVIOLÁVEL.** Adaptação enxuta das regras de disciplina do `CLAUDE.md` do govstack, projetadas durante meses de prática, traduzidas para o contexto do super-app.
> Este documento substitui o `CLAUDE.md` aqui. Quando trabalhar neste repositório (humano ou agente), siga o que está escrito abaixo.

---

## 1. Identidade git (INVIOLÁVEL)

- Email obrigatório em todos os commits: **`narcisolcf@gmail.com`**
- Antes de cada commit, rodar `git config user.email` e confirmar.
- **NUNCA** commitar direto na `main`. Sempre via branch:
  - `feat/...` — nova funcionalidade
  - `fix/...` — correção de bug
  - `chore/...` — scripts, configs, documentação não-funcional
  - `refactor/...` — refactor sem mudança funcional
  - `docs/...` — apenas documentação
  - `style/...` — formatação

---

## 2. Branches e PRs

- Toda etapa do `PLANO.md` vira **uma única PR** mergeada na `main`.
- Sub-etapas dentro de uma etapa podem virar PRs separadas se ajudar revisão, mas a etapa só é considerada concluída quando todas as sub-etapas estão mergeadas.
- **Nunca abrir branch da etapa N+1 enquanto a PR da etapa N estiver aberta.** Etapas dependem umas das outras pelo design do plano.
- Antes de abrir branch nova: `git fetch origin && git log --all --oneline --not main` para checar se há commits órfãos esquecidos.

---

## 3. Mensagens de commit (semântico)

```
feat(fluxo): adicionar tela de cadastro de instrumento
fix(fluxo): corrigir cálculo de tolerância no semáforo
refactor(shell): extrair Sidebar para packages/shell
chore: atualizar dependências do Vite
docs: registrar ADR-0003 sobre absorção do LexArena
```

Escopo (entre parênteses) pode ser: `fluxo`, `arena`, `shell`, `db`, `ui`, `supabase`, `ci`, ou ausente para mudanças globais.

---

## 4. Banco de dados — migrations imutáveis (INVIOLÁVEL)

- Toda migration em `supabase/migrations/` segue numeração sequencial: `001_init_core.sql`, `002_helpers.sql`, etc.
- **Migrations já mergeadas são IMUTÁVEIS.** Nunca alterar, nunca deletar.
- Correção de problema em migration aplicada → criar **nova migration** que corrige (ALTER, DROP+CREATE, etc.).
- O banco ativo é o projeto Supabase próprio do SmartGovernance. Qualquer `supabase db push` exige **confirmação explícita** do usuário.
- Migrations só nascem dentro da branch da etapa que as introduz. Não criar migration "adiantada" fora de `feat/etapa-N`.

---

## 5. RLS obrigatório em toda tabela

Toda tabela de tenant (em `core.*`, `fluxo.*`, futuro `arena.*`) precisa:

- Coluna `tenant_id UUID NOT NULL` com FK para `core.tenants(id)`.
- Policy de SELECT: `tenant_id = core.get_tenant_id()`.
- Policy de INSERT/UPDATE/DELETE: idem + verificação de papel quando aplicável.
- Bypass de Master via `core.is_master()` em policies `SECURITY DEFINER`.
- Trigger `core.set_updated_at()` em `BEFORE UPDATE`.

---

## 6. Helpers SQL sempre em `core.*`

Funções de plataforma vivem em `core.*`. **Nunca** recriar em `public.*` ou em outro schema:

- `core.get_tenant_id()` — lê JWT
- `core.get_user_id()` — lê JWT
- `core.is_master()` — true para Master da Expert
- `core.has_role(role)` — RBAC por tenant
- `core.has_module(slug)` — gating de módulo (Fluxo, Arena, etc.)
- `core.set_updated_at()` — trigger genérico
- `core.handle_new_user()` — provisionamento via `auth.users`

---

## 7. Frontend — AbortController em todo `useEffect` Supabase (OBRIGATÓRIO)

```ts
useEffect(() => {
  const controller = new AbortController();
  (async () => {
    try {
      const { data } = await supabase
        .from('fluxo.instrumentos')
        .select('*')
        .abortSignal(controller.signal);
      // ...
    } catch (err: any) {
      if (err.name === 'AbortError' || controller.signal.aborted) return;
      throw err;
    }
  })();
  return () => controller.abort();
}, [deps]);
```

---

## 8. Substituição completa (INVIOLÁVEL)

Refactor que cria nova versão de arquivo **deleta a antiga na mesma PR**.

- `Sidebar.tsx` → `layout/Sidebar.tsx`? `git rm` da antiga no mesmo commit.
- Função SQL renomeada de schema? `DROP FUNCTION` da antiga na mesma migration.
- Componente shadcn instalado mas não usado? Deletar.

Sem comentário e sem task aberta de remoção, conviver duas versões é violação.

---

## 9. Plano antes de código (INVIOLÁVEL)

Migration, tabela, página, Edge Function ou componente de uma etapa futura **não** são criados antes da hora. Só nascem dentro da branch da própria etapa, quando a anterior está mergeada.

- O `PLANO.md` pode **reservar** nomes de arquivos e tabelas ("a migration `005_fluxo_pncp.sql` será criada na Fase A do Macro 2").
- Mas o arquivo SQL ou TSX só existe dentro da branch que vai mergear a feature.
- Antes de começar uma etapa, rodar `git status` garantindo que não há arquivo órfão de planejamento adiantado.

---

## 10. Dívidas técnicas registradas

- Manter arquivo `DIVIDAS-TECNICAS.md` na raiz.
- Toda dívida descoberta durante uma etapa é registrada como `DT-N` no mesmo PR (não acumula para PR `docs:` futura).
- Quando uma PR resolve uma dívida listada, mover o item para "Itens já resolvidos" com referência ao PR.

---

## 11. Relatório de navegação (durante e após go-live)

- A partir da Etapa 11 (go-live Crato), manter `docs/Relatorio_navegacao.md`.
- Toda vez que um problema for descoberto em smoke test ou em produção (erro visível, comportamento inesperado, RLS, render quebrado, CORS), registrar:
  - Linha na tabela "Sumário rápido"
  - Seção de detalhamento técnico (sintoma exato, diagnóstico, solução, commit)
  - Linha na "Cronologia da sessão"
- Documento vivo, não congela após merge.

---

## 12. Segurança

- **NUNCA** commitar `.env`. Chaves vão em `apps/fluxo/.env.local` (gitignored) ou em `supabase secrets set`.
- **NUNCA** `git push --force` na `main`.
- **NUNCA** `--no-verify` em hooks.
- Chaves de IA criptografadas com pgcrypto — nunca expor em plaintext no código do front.
- `service_role` key do Supabase **jamais** no bundle do front. Só em Edge Functions.
- Tela de login institucional não pode ser alterada visualmente sem solicitação expressa.

---

## 13. Runtime — uma sessão de IA por vez (INVIOLÁVEL)

Antes de qualquer comando git que modifique estado (`commit`, `checkout`, `pull`, `push`, `merge`, `rebase`, `reset`, `branch`, `stash`), executar:

```sh
pgrep -af "claude" | grep -v $$
```

Se houver outra sessão Claude rodando neste repositório, **PARAR** imediatamente e reportar. Não prosseguir.

---

## 14. Git — jamais checkout direto na `main` ou `master` (INVIOLÁVEL)

Jamais executar `git checkout main`, `git switch main`, sem autorização explícita do usuário no turno atual. Para comparar com main, usar:

```sh
git fetch origin
git log origin/main..HEAD
git diff origin/main...HEAD
```

---

## 15. Ondas e ordem de execução

A ordem do `PLANO.md` é a ordem de execução. Nunca pular etapa porque parece "óbvia".

- Etapa 1 (Foundation) destrava todas as outras.
- Etapa 2 (Backend) destrava Etapa 3 (Auth) que destrava Etapa 4 (Shell).
- Etapa 5 (Cadastros) destrava Etapa 6 (Instrumentos) que destrava Etapa 7 (Semáforo).
- Etapas 8-10 podem rodar em ordem flexível dentro do mesmo bloco, mas só após Etapa 7.
- Etapa 11 (Go-live) só depois de tudo.

---

## Por que essa disciplina existe

Cada uma dessas regras existe porque, em outra base de código irmã (govstack), elas foram aprendidas no contra-exemplo. Migrations editadas em produção quebraram rastreabilidade. Refactors parciais deixaram componentes órfãos visíveis depois de meses. Branches esquecidas viraram esqueletos. Dívidas não registradas viraram surpresa em sprints futuras. RLS frouxa vazou dados entre tenants em ambiente de desenvolvimento.

Manter essas convenções é o que separa um produto vendável de uma bagunça vendida.

---

*Adaptado do `CLAUDE.md` do govstack — versão SmartGovernance, Maio de 2026.*
