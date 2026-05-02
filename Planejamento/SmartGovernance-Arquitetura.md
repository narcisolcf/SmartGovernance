# SmartGovernance · Arquitetura do MVP

**Documento técnico — Módulo Fluxo**
Expert Assessoria e Consultoria
Maio de 2026

---

## Sumário executivo

SmartGovernance é a plataforma de governança de processos para o Poder Público desenvolvida pela Expert Assessoria e Consultoria. O primeiro módulo a entrar em produção, denominado **SmartGovernance · Fluxo**, materializa operacionalmente a proposta de Governança de Fluxo e Resultado: registra os marcos críticos da vida de cada contrato, obra ou ata de registro de preços, calcula o tempo entre eles e dispara semáforos quando o ritmo sai do padrão saudável.

A plataforma nasce como Progressive Web App (PWA) instalável no iPhone, com migração planejada para app empacotado via Capacitor em fase futura — sem reescrita de código. A arquitetura foi desenhada para multi-tenancy desde o primeiro dia, permitindo atender Crato e qualquer outro município sem refatoração.

O presente documento descreve a arquitetura técnica do MVP e o roadmap de implementação. O **Anexo A** apresenta a identidade visual oficial do produto.

---

## 1. Posicionamento do produto

### 1.1. O que SmartGovernance é

SmartGovernance é a materialização tecnológica do método de consultoria. É o painel onde o trabalho de diagnóstico de fluxo descrito na proposta comercial acontece de forma sistemática, rastreável e auditável.

### 1.2. O que SmartGovernance não é

A delimitação técnica do produto reflete a delimitação contratual da consultoria. SmartGovernance não emite empenho, não atesta medição, não gera minuta de contrato, não controla saldo orçamentário e não substitui sistemas oficiais do município (e-Cidade, IPM, Ábaco, GRP). Em fase futura, lê dados desses sistemas em modo somente leitura e adiciona uma camada analítica que hoje não existe.

### 1.3. Marca-mãe e módulos

SmartGovernance é uma plataforma que abriga módulos especializados. O MVP entrega o primeiro deles:

- **SmartGovernance · Fluxo** — governança contratual (escopo deste documento)
- **SmartGovernance · Integridade** — futuro (MMIP, PNTP, transparência ativa)
- **SmartGovernance · Estratégia** — futuro (BSC, indicadores de PPA)

A escolha da arquitetura modular permite expansão comercial sem retrabalho técnico.

### 1.4. Identificadores técnicos

- Identificador do app no manifest PWA: `br.com.smartgovernance.app`
- Bundle ID reservado para Capacitor: `br.com.smartgovernance.fluxo`
- Slug interno do módulo MVP: `fluxo`

---

## 2. Modelo de domínio

O modelo de dados é deliberadamente enxuto. Sete entidades centrais cobrem todo o ciclo de governança contratual.

### 2.1. Tenant (Município)

Unidade primária de isolamento de dados. Cada município é um tenant. Toda tabela do sistema contém uma coluna `tenant_id` e toda política de Row Level Security (RLS) verifica essa coluna antes de qualquer operação de leitura ou escrita.

### 2.2. Departamento (Secretaria)

Unidade organizacional dentro do tenant. Corresponde a uma Secretaria municipal. É a granularidade na qual a consultoria é contratada.

### 2.3. Instrumento

Entidade-pai genérica que representa qualquer instrumento contratual em execução. Tem três subtipos:

- **Contrato** — prestação de serviço, fornecimento, locação
- **Obra** — subtipo com campos próprios (ART, RRT, percentual físico de execução)
- **Ata de Registro de Preços (ARP)** — com campos de adesão e quantitativo remanescente

A unificação dos três tipos sob a mesma entidade simplifica o motor de semáforo e evita duplicação de regras.

### 2.4. Marco

O coração analítico do sistema. Cada Instrumento possui uma cadeia de marcos previstos: Ordem de Serviço, Medição, Atesto, Empenho, Liquidação, Pagamento, Repactuação, Aditivo, Recebimento Provisório, Recebimento Definitivo. Cada marco carrega:

- `data_prevista` — quando deveria ocorrer
- `data_realizada` — quando efetivamente ocorreu (NULL se ainda em aberto)
- `responsavel_designado` — quem responde por aquele marco
- `tipo_marco` — referência à regra de cadência aplicável

A leitura do tempo entre marcos é o que produz o diagnóstico mensal.

### 2.5. Regra de Cadência

Configuração que define o que é considerado prazo saudável para cada tipo de marco. Exemplo: "atesto após medição não deve passar de 5 dias úteis; tolerância de 30% antes de virar vermelho". Cada departamento pode customizar suas próprias regras, porque obras de infraestrutura têm cadência diferente de aquisição de material de escritório.

### 2.6. Alerta

Registro gerado automaticamente pelo motor de semáforo quando um marco entra em zona amarela ou vermelha. Possui destinatário (gestor da secretaria, fiscal designado, prefeito), canal de envio (push, e-mail, ambos) e estado (aberto, ciente, resolvido).

### 2.7. Diagnóstico Mensal

Entidade que consolida o trabalho do mês para uma secretaria. Agrega gargalos identificados, indicadores de maturidade de governança, recomendações priorizadas e comparação com o mês anterior. É o documento que, gerado em PDF e DOCX, vira o Relatório de Diagnóstico Mensal entregue ao secretário titular — produto formal previsto na proposta de consultoria.

---

## 3. Lógica do semáforo

A lógica do semáforo é a alma do produto. Por isso é simples e auditável.

Cada marco em aberto compara o tempo decorrido desde a data prevista contra a regra de cadência aplicável. Três estados possíveis:

| Estado | Critério | Significado operacional |
|---|---|---|
| Verde | Dentro do prazo previsto | Ritmo saudável. Nenhuma ação. |
| Amarelo | Ultrapassou prazo, dentro da tolerância | Atenção. Alerta enviado ao responsável. |
| Vermelho | Ultrapassou tolerância | Gargalo confirmado. Entra na Matriz de Gargalos do diagnóstico mensal. |

A tolerância padrão é 30% sobre o prazo previsto, configurável por regra de cadência. O semáforo do Instrumento como um todo é o pior estado entre seus marcos abertos — isso permite leitura instantânea no painel executivo.

O motor de semáforo executa em uma Edge Function do Supabase com agendamento diário (cron). Ele recalcula o estado de todos os marcos abertos, gera alertas para os que mudaram de estado e dispara as notificações.

---

## 4. Arquitetura técnica

### 4.1. Stack

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Build | Vite + TypeScript | Stack já dominado pela Expert no SGEM |
| UI | React + Tailwind + shadcn/ui | Componentes acessíveis, mobile-first nativo |
| PWA | vite-plugin-pwa (Workbox) | Service Worker, manifest, instalação no iPhone |
| Estado | TanStack Query + Zustand | Cache de servidor mais estado local de UI |
| Backend | Supabase (Postgres, Auth, RLS, Edge Functions, Storage) | Multi-tenancy nativo, mesma stack do SGEM |
| Notificações | Web Push API (VAPID) | Funciona em iPhone iOS 16.4+; abstraído para nativo no futuro |
| Empacotamento futuro | Capacitor | Migração de PWA para app nativo sem reescrita |

### 4.2. Estratégia de frontend instalável (Caminho C)

O frontend é desenvolvido como Progressive Web App instalável diretamente no iPhone via Safari. A escolha por PWA agora, com migração planejada para Capacitor depois, foi feita por três razões:

- **Velocidade de iteração.** PWA permite publicar correções instantaneamente, sem ciclo de revisão da App Store. Em fase de descoberta de produto, isso é crítico.
- **Custo zero de distribuição.** Não há taxa anual de US$ 99 da Apple Developer, não há fricção de submissão, não há rejeição por "audiência limitada" — risco real para apps verticais de governo.
- **Migração trivial no futuro.** Quando o produto tiver tração comercial em múltiplos municípios e exigir presença na App Store como diferencial, o Capacitor empacota o mesmo código React em app iOS sem reescrita.

Para que essa migração futura seja indolor, o código segue uma regra arquitetural rígida desde o primeiro commit: toda funcionalidade que possa um dia diferir entre web e nativo (notificações, armazenamento local, compartilhamento, biometria) passa por um adaptador isolado em `src/platform/`. No PWA, o adaptador chama as APIs do navegador. No Capacitor futuro, o mesmo adaptador chama plugins nativos. O resto da aplicação não sabe da diferença.

### 4.3. Multi-tenancy

A separação entre municípios é feita em três camadas:

**Camada de banco.** Toda tabela contém `tenant_id`. Toda política de RLS verifica `tenant_id` contra o JWT do Supabase Auth antes de qualquer operação. Não existe consulta sem filtro de tenant — é fisicamente impossível um usuário do município A ler dados do município B.

**Camada de aplicação.** A sessão do usuário carrega o `tenant_id` no JWT. Todas as queries do TanStack Query são chaveadas por tenant. Mudança de tenant invalida o cache.

**Camada de UI.** O seletor de tenant aparece apenas para usuários Master da Expert que atendem múltiplos municípios. Para gestores de secretaria do município, o tenant é fixo e invisível.

### 4.4. Papéis e permissões

Três níveis de acesso, todos enforced via RLS:

- **Master** — equipe Expert. Vê e edita tudo dentro dos tenants em que está designado. Configura regras de cadência. Gera diagnóstico mensal.
- **Gestor da Secretaria** — gestor designado pelo município. Vê apenas instrumentos do seu departamento. Atualiza marcos realizados. Marca alertas como cientes. Não edita regras de cadência.
- **Visualizador** — prefeito, controle interno, secretário de finanças. Acesso somente leitura aos painéis consolidados do tenant inteiro.

### 4.5. Integração com sistemas legados (Fase 2)

A integração com o sistema oficial do município (e-Cidade, IPM, Ábaco ou similar) está fora do MVP. Será implementada em fase posterior, depois que o produto rodar com entrada manual em pelo menos uma secretaria do Crato por dois ciclos mensais completos.

A arquitetura prevê uma camada `external_sync` com adaptadores por tenant. Cada município usa um sistema diferente, então o adaptador é específico do tenant. A sincronização é sempre read-only — SmartGovernance lê dados de empenho, liquidação e pagamento do sistema oficial, mas nunca escreve neles. A escrita continua no sistema do município, preservando as competências do fiscal de contrato e da contabilidade municipal.

---

## 5. Telas do MVP

O MVP entrega seis telas, desenhadas mobile-first para tela de iPhone (390 por 844 pontos) e adaptadas para desktop. A navegação principal é uma bottom navigation bar com quatro abas para gestores e cinco para Master.

| Tela | Função | Usuários |
|---|---|---|
| Login | Acesso institucional via senha, Certificado A3 ou SSO Gov.br | Todos |
| Painel | Dashboard executivo com semáforos por secretaria, ordenado por vermelhos primeiro | Todos |
| Instrumentos | Lista e cadastro de contratos, obras e ARPs | Master, Gestor |
| Linha do tempo | Visualização vertical dos marcos do instrumento, com registro de marco realizado | Master, Gestor |
| Alertas | Fila do que está vencendo ou vencido, com ação rápida | Todos |
| Diagnóstico | Gerador de relatório mensal consolidado em PDF e DOCX | Master |

A identidade visual de todas as telas segue o padrão estabelecido na tela de splash apresentada no **Anexo A**: paleta dark (midnight #080F21), accents em ciano (#22D3EE) e violeta (#A78BFA), tipografia Space Grotesk para títulos e Inter para corpo de texto.

---

## 6. Roadmap de implementação

O MVP é entregue em dez semanas, distribuídas em sete fases:

| Fase | Duração | Entrega principal |
|---|---|---|
| Setup | Semana 1 | Projeto Vite, Supabase configurado, schema base com RLS, manifest PWA com identidade SmartGovernance, pasta `src/platform/` desenhada |
| Domínio | Semanas 2 e 3 | CRUD completo de Instrumento, Marco, Regra de Cadência |
| Motor de semáforo | Semana 4 | Edge Function com cron diário recalculando estados |
| Telas core | Semanas 5 e 6 | Painel, Linha do tempo, Alertas, com bottom navigation e safe areas do iPhone |
| Push e e-mail | Semana 7 | Web Push via VAPID, fallback de e-mail, adaptador isolado em `src/platform/notifications.ts` |
| Diagnóstico | Semanas 8 e 9 | Gerador de relatório mensal em PDF e DOCX, fechando o ciclo da proposta de consultoria |
| Hardening e piloto | Semana 10 | Auditoria de RLS, ajustes de UX, piloto em uma secretaria do Crato |

A Fase 2, com integração aos sistemas legados do município e eventual empacotamento via Capacitor, é precificada e planejada separadamente após o piloto.

---

## 7. Decisões arquiteturais críticas

Três escolhas de arquitetura sustentam todas as decisões deste documento e merecem destaque para revisão técnica.

**Multi-tenant desde o dia um.** A Expert atende múltiplos municípios. Refatorar de single-tenant para multi-tenant em produção é doloroso e arriscado. O custo marginal de fazer multi-tenant desde o primeiro commit é pequeno; o custo de migrar depois é alto. A decisão é assimétrica e a favor de fazer agora.

**Entrada manual antes de integração.** Integração com ERPs municipais consome tipicamente 60% do esforço de um SaaS B2G e cria dependência política da TI do município e do fornecedor do ERP. Começar com entrada manual permite provar o valor do diagnóstico em duas secretarias antes de investir em integração. A integração depois é vendida como upgrade — não como obrigação inicial.

**Modelo de marco genérico.** Resistir à tentação arquitetural de criar tabelas separadas para Obra, Contrato de Serviço e ARP. Todos têm marcos; mudam apenas os campos auxiliares. Um modelo unificado de Marcos e Cadência é o que torna o motor de semáforo simples, auditável e reutilizável entre tipos de instrumento.

---

## 8. Considerações finais

A arquitetura descrita neste documento foi projetada para entregar valor desde o primeiro mês de operação, sem promessas tecnológicas que excedam a real necessidade da consultoria. A simplicidade do modelo de domínio, a escolha por PWA antes de app nativo e a postergação consciente da integração com sistemas legados são todas escolhas que privilegiam time-to-value sobre sofisticação técnica desnecessária.

SmartGovernance · Fluxo é a tradução fiel, em software, do método de consultoria da Expert: identificar onde o ritmo da execução contratual diverge do ritmo planejado pelo gestor e devolver, mês a mês, um diagnóstico acionável.

---

## Anexo A — Identidade visual do produto

A imagem a seguir apresenta a identidade visual oficial do SmartGovernance, na configuração de tela de acesso institucional (splash mais login). Os elementos visuais consagrados nesta tela — paleta de cores, tipografia, holo-orb central, padrão de partículas, gradiente ciano-violeta — formam o sistema de design de toda a plataforma.

![Identidade visual SmartGovernance — tela de acesso institucional](anexo-visual.png)

*Figura 1 · Tela de acesso institucional do SmartGovernance*

### Especificações de design

| Elemento | Especificação |
|---|---|
| Tema | Dark mode institucional |
| Cor de fundo principal | #080F21 (midnight blue) |
| Accent primário | #22D3EE (ciano) |
| Accent secundário | #A78BFA (violeta) |
| Verde de sistema operante | #22C55E |
| Tipografia de títulos | Space Grotesk (500, 600, 700) |
| Tipografia de corpo | Inter (400, 500, 600, 700) |
| Gradiente de marca | linear-gradient(135deg, #22D3EE → #A78BFA) |
| Espaçamento base | 8px (escala 4-8-12-16-24-32-48) |
| Border radius padrão | 10px (botões), 12px (cards) |

### Métodos de autenticação suportados

Senha institucional, Certificado Digital A3 e SSO Gov.br — coerente com o ambiente de Poder Público brasileiro. A escolha por suportar Gov.br desde o lançamento posiciona o produto alinhado à política federal de identidade digital única.

### Conformidade

A identidade comunica explicitamente conformidade com a LGPD no rodapé, reforçando o posicionamento institucional do produto.

---

*Documento elaborado por Expert Assessoria e Consultoria. Dr. Narciso Lopes da Costa Filho — OAB/CE 26.050. Maio de 2026.*
