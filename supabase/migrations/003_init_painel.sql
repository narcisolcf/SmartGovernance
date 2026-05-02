-- ════════════════════════════════════════════════════════════
--  Migration 003 — Painel Gerencial (SKU: PAINEL_GERENCIAL)
-- ════════════════════════════════════════════════════════════
--  Cria as tabelas do módulo Painel Gerencial:
--    fornecedores, regras_cadencia, instrumentos, marcos,
--    alertas, diagnosticos_mensais.
--
--  Toda tabela com tenant_id + RLS verificando:
--    tenant_id = core.get_tenant_id()
--    AND core.has_module('PAINEL_GERENCIAL')
--
--  IMUTÁVEL após mergeada na main.
-- ════════════════════════════════════════════════════════════

BEGIN;

-- ─── ENUMs do Painel ───────────────────────────────────────
CREATE TYPE painel.tipo_instrumento AS ENUM (
  'contrato',                -- Prestação de serviço, fornecimento, locação
  'obra',                    -- Subtipo com ART/RRT, % físico
  'ata_registro_precos',     -- ARP
  'dispensa',                -- Dispensa de licitação
  'inexigibilidade'          -- Inexigibilidade
);

CREATE TYPE painel.tipo_marco AS ENUM (
  'ordem_servico',
  'medicao',
  'atesto',
  'empenho',
  'liquidacao',
  'pagamento',
  'aditivo',
  'repactuacao',
  'recebimento_provisorio',
  'recebimento_definitivo'
);

CREATE TYPE painel.estado_marco AS ENUM (
  'pendente',                -- ainda não realizado, dentro do prazo
  'verde',                   -- realizado no prazo
  'amarelo',                 -- atrasado, dentro da tolerância
  'vermelho'                 -- gargalo confirmado (extrapolou tolerância)
);

CREATE TYPE painel.estado_alerta AS ENUM (
  'aberto',
  'ciente',                  -- usuário viu mas não resolveu
  'resolvido'
);

CREATE TYPE painel.canal_alerta AS ENUM ('push', 'email', 'ambos', 'silencioso');

-- ─── painel.fornecedores ──────────────────────────────────
-- Fornecedores referenciados pelos instrumentos.
-- CNPJ é único por tenant.
CREATE TABLE painel.fornecedores (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  cnpj            TEXT NOT NULL,
  razao_social    TEXT NOT NULL,
  nome_fantasia   TEXT,
  email           TEXT,
  telefone        TEXT,
  status          core.entity_status NOT NULL DEFAULT 'active',
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, cnpj)
);
COMMENT ON TABLE painel.fornecedores IS 'Fornecedores referenciados pelos contratos/obras/ARPs';

CREATE INDEX fornecedores_tenant_idx ON painel.fornecedores(tenant_id);

ALTER TABLE painel.fornecedores ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_fornecedores_updated BEFORE UPDATE ON painel.fornecedores
  FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ─── painel.regras_cadencia ───────────────────────────────
-- Define prazo saudável por (departamento, tipo_marco).
-- Ex: "atesto após medição não passa de 5 dias úteis,
--     tolerância de 30% antes de virar vermelho".
CREATE TABLE painel.regras_cadencia (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id             UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  organization_id       UUID REFERENCES core.organizations(id) ON DELETE CASCADE, -- NULL = regra global do tenant
  tipo_marco            painel.tipo_marco NOT NULL,
  prazo_dias            INTEGER NOT NULL CHECK (prazo_dias >= 0),                 -- prazo padrão em dias úteis
  tolerancia_percent    NUMERIC(5,2) NOT NULL DEFAULT 30.00 CHECK (tolerancia_percent >= 0),
  descricao             TEXT,
  status                core.entity_status NOT NULL DEFAULT 'active',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, organization_id, tipo_marco)
);
COMMENT ON TABLE painel.regras_cadencia IS 'Configuração de prazo saudável por (departamento, tipo_marco)';

CREATE INDEX regras_cadencia_tenant_idx ON painel.regras_cadencia(tenant_id);
CREATE INDEX regras_cadencia_lookup_idx ON painel.regras_cadencia(tenant_id, organization_id, tipo_marco);

ALTER TABLE painel.regras_cadencia ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_regras_cadencia_updated BEFORE UPDATE ON painel.regras_cadencia
  FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ─── painel.instrumentos ──────────────────────────────────
-- Contratos, obras, ARPs unificados sob a mesma entidade.
-- Subtipo via campo `tipo`.
CREATE TABLE painel.instrumentos (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id           UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  organization_id     UUID NOT NULL REFERENCES core.organizations(id) ON DELETE RESTRICT,
  fornecedor_id       UUID REFERENCES painel.fornecedores(id) ON DELETE SET NULL,
  gestor_designado_id UUID REFERENCES core.agents(id) ON DELETE SET NULL,
  tipo                painel.tipo_instrumento NOT NULL,
  numero              TEXT NOT NULL,                              -- "CT-2026-0184"
  objeto              TEXT NOT NULL,                              -- descrição do objeto
  valor_inicial       NUMERIC(15,2),
  valor_atualizado    NUMERIC(15,2),
  vigencia_inicio     DATE,
  vigencia_fim        DATE,
  -- Campos específicos de obra (NULL se tipo != 'obra')
  art_rrt             TEXT,
  percentual_fisico   NUMERIC(5,2) CHECK (percentual_fisico BETWEEN 0 AND 100),
  -- Estado consolidado (calculado pelo motor de semáforo na Etapa 7)
  estado_atual        painel.estado_marco DEFAULT 'pendente',
  status              core.entity_status NOT NULL DEFAULT 'active',
  metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, numero)
);
COMMENT ON TABLE painel.instrumentos IS 'Contratos, obras e ARPs (entidade unificada)';

CREATE INDEX instrumentos_tenant_idx       ON painel.instrumentos(tenant_id);
CREATE INDEX instrumentos_organization_idx ON painel.instrumentos(organization_id);
CREATE INDEX instrumentos_estado_idx       ON painel.instrumentos(estado_atual) WHERE status = 'active';
CREATE INDEX instrumentos_tipo_idx         ON painel.instrumentos(tipo);

ALTER TABLE painel.instrumentos ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_instrumentos_updated BEFORE UPDATE ON painel.instrumentos
  FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ─── painel.marcos ────────────────────────────────────────
-- Cadeia de marcos previstos para cada instrumento.
-- Coração analítico do sistema. O tempo entre marcos vira
-- diagnóstico no relatório mensal.
CREATE TABLE painel.marcos (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id           UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  instrumento_id      UUID NOT NULL REFERENCES painel.instrumentos(id) ON DELETE CASCADE,
  tipo_marco          painel.tipo_marco NOT NULL,
  ordem               INTEGER NOT NULL,                                  -- ordem na cadeia (1, 2, 3...)
  data_prevista       DATE,                                              -- quando deveria ocorrer
  data_realizada      DATE,                                              -- quando ocorreu (NULL se aberto)
  responsavel_id      UUID REFERENCES core.agents(id) ON DELETE SET NULL,
  estado              painel.estado_marco NOT NULL DEFAULT 'pendente',
  observacao          TEXT,
  anexo_url           TEXT,                                              -- bucket Storage path
  metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (instrumento_id, tipo_marco, ordem)
);
COMMENT ON TABLE painel.marcos IS 'Eventos do ciclo de execução do instrumento. Tempo entre marcos = diagnóstico.';

CREATE INDEX marcos_tenant_idx        ON painel.marcos(tenant_id);
CREATE INDEX marcos_instrumento_idx   ON painel.marcos(instrumento_id, ordem);
CREATE INDEX marcos_estado_aberto_idx ON painel.marcos(estado) WHERE data_realizada IS NULL;

ALTER TABLE painel.marcos ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_marcos_updated BEFORE UPDATE ON painel.marcos
  FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ─── painel.alertas ───────────────────────────────────────
-- Gerados automaticamente pelo motor de semáforo (Etapa 7)
-- quando um marco muda de verde→amarelo ou amarelo→vermelho.
CREATE TABLE painel.alertas (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id           UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  marco_id            UUID NOT NULL REFERENCES painel.marcos(id) ON DELETE CASCADE,
  destinatario_id     UUID REFERENCES core.users(id) ON DELETE SET NULL,
  severidade          painel.estado_marco NOT NULL,            -- amarelo ou vermelho
  canal               painel.canal_alerta NOT NULL DEFAULT 'ambos',
  estado              painel.estado_alerta NOT NULL DEFAULT 'aberto',
  mensagem            TEXT,                                     -- texto humano para push/email
  enviado_em          TIMESTAMPTZ,                              -- quando push/email saiu
  ciente_em           TIMESTAMPTZ,                              -- usuário marcou como ciente
  resolvido_em        TIMESTAMPTZ,
  metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE painel.alertas IS 'Alertas de semáforo gerados pelo motor (Etapa 7)';

CREATE INDEX alertas_tenant_idx       ON painel.alertas(tenant_id);
CREATE INDEX alertas_destinatario_idx ON painel.alertas(destinatario_id, estado);
CREATE INDEX alertas_marco_idx        ON painel.alertas(marco_id);
CREATE INDEX alertas_abertos_idx      ON painel.alertas(tenant_id, severidade) WHERE estado = 'aberto';

ALTER TABLE painel.alertas ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_alertas_updated BEFORE UPDATE ON painel.alertas
  FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ─── painel.diagnosticos_mensais ──────────────────────────
-- Consolidação mensal por secretaria. Vira o Relatório de
-- Diagnóstico Mensal (PDF + DOCX) entregue na devolutiva.
CREATE TABLE painel.diagnosticos_mensais (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id                   UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  organization_id             UUID NOT NULL REFERENCES core.organizations(id) ON DELETE CASCADE,
  ano                         SMALLINT NOT NULL CHECK (ano BETWEEN 2020 AND 2099),
  mes                         SMALLINT NOT NULL CHECK (mes BETWEEN 1 AND 12),
  matriz_gargalos             JSONB,                          -- estrutura: { tipo_marco: { dias_medio: N, count_vermelho: M } }
  comparativo_mes_anterior    JSONB,                          -- diff vs mês N-1
  recomendacoes               TEXT[],                         -- lista priorizada (Master escreve)
  responsaveis_sugeridos      JSONB,                          -- { recomendacao_idx: agent_id }
  indicadores_maturidade      JSONB,                          -- rubrica qualitativa
  pdf_storage_path            TEXT,                           -- 'tenant_id/org_id/ano-mes.pdf'
  docx_storage_path           TEXT,                           -- 'tenant_id/org_id/ano-mes.docx'
  gerado_por                  UUID REFERENCES core.users(id) ON DELETE SET NULL,
  gerado_em                   TIMESTAMPTZ,                    -- quando o PDF/DOCX foi gerado
  status                      core.entity_status NOT NULL DEFAULT 'active',
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, organization_id, ano, mes)
);
COMMENT ON TABLE painel.diagnosticos_mensais IS 'Relatório mensal por secretaria. Output da consultoria Expert.';

CREATE INDEX diag_tenant_idx ON painel.diagnosticos_mensais(tenant_id, ano DESC, mes DESC);
CREATE INDEX diag_org_idx    ON painel.diagnosticos_mensais(organization_id, ano DESC, mes DESC);

ALTER TABLE painel.diagnosticos_mensais ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_diag_updated BEFORE UPDATE ON painel.diagnosticos_mensais
  FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ═══════════════════════════════════════════════════════════
--  RLS Policies — Painel Gerencial
-- ═══════════════════════════════════════════════════════════
-- Padrão de TODAS as policies aqui:
--   USING:      tenant_id = core.get_tenant_id()
--               AND core.has_module('PAINEL_GERENCIAL')
--   Master:     OR core.is_master() (cross-tenant)
--   Mutações:   exigem RBAC mínimo (gestor) além do gating
-- ═══════════════════════════════════════════════════════════

-- ── painel.fornecedores ──
CREATE POLICY fornecedores_select ON painel.fornecedores FOR SELECT
  USING (
    (tenant_id = core.get_tenant_id() AND core.has_module('PAINEL_GERENCIAL'))
    OR core.is_master()
  );
CREATE POLICY fornecedores_modify ON painel.fornecedores FOR ALL
  USING (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
      AND core.has_role_or_above('gestor')
    )
  )
  WITH CHECK (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
    )
  );

-- ── painel.regras_cadencia ──
CREATE POLICY regras_cadencia_select ON painel.regras_cadencia FOR SELECT
  USING (
    (tenant_id = core.get_tenant_id() AND core.has_module('PAINEL_GERENCIAL'))
    OR core.is_master()
  );
CREATE POLICY regras_cadencia_modify ON painel.regras_cadencia FOR ALL
  USING (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
      AND core.has_role_or_above('gestor')
    )
  )
  WITH CHECK (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
    )
  );

-- ── painel.instrumentos ──
CREATE POLICY instrumentos_select ON painel.instrumentos FOR SELECT
  USING (
    (tenant_id = core.get_tenant_id() AND core.has_module('PAINEL_GERENCIAL'))
    OR core.is_master()
  );
CREATE POLICY instrumentos_modify ON painel.instrumentos FOR ALL
  USING (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
      AND core.has_role_or_above('gestor')
    )
  )
  WITH CHECK (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
    )
  );

-- ── painel.marcos ──
CREATE POLICY marcos_select ON painel.marcos FOR SELECT
  USING (
    (tenant_id = core.get_tenant_id() AND core.has_module('PAINEL_GERENCIAL'))
    OR core.is_master()
  );
CREATE POLICY marcos_modify ON painel.marcos FOR ALL
  USING (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
      AND core.has_role_or_above('gestor')
    )
  )
  WITH CHECK (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
    )
  );

-- ── painel.alertas ──
-- SELECT: tenant inteiro vê (filtra no front por destinatario_id)
-- UPDATE: só destinatário pode marcar como ciente; Master pode tudo
CREATE POLICY alertas_select ON painel.alertas FOR SELECT
  USING (
    (tenant_id = core.get_tenant_id() AND core.has_module('PAINEL_GERENCIAL'))
    OR core.is_master()
  );
CREATE POLICY alertas_update ON painel.alertas FOR UPDATE
  USING (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
      AND (destinatario_id = auth.uid() OR core.has_role_or_above('gestor'))
    )
  )
  WITH CHECK (
    core.is_master()
    OR (tenant_id = core.get_tenant_id() AND core.has_module('PAINEL_GERENCIAL'))
  );
-- INSERT/DELETE: só motor de semáforo (Edge Function com SECURITY DEFINER) — sem policy aberta

-- ── painel.diagnosticos_mensais ──
CREATE POLICY diag_select ON painel.diagnosticos_mensais FOR SELECT
  USING (
    (tenant_id = core.get_tenant_id() AND core.has_module('PAINEL_GERENCIAL'))
    OR core.is_master()
  );
CREATE POLICY diag_modify ON painel.diagnosticos_mensais FOR ALL
  USING (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
      AND core.has_role_or_above('gestor')
    )
  )
  WITH CHECK (
    core.is_master()
    OR (
      tenant_id = core.get_tenant_id()
      AND core.has_module('PAINEL_GERENCIAL')
    )
  );

COMMIT;
