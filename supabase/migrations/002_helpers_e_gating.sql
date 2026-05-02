-- ════════════════════════════════════════════════════════════
--  Migration 002 — Helpers e Gating
-- ════════════════════════════════════════════════════════════
--  Cria as funções helper de plataforma (lidas pelas policies
--  de RLS de TODAS as tabelas multi-tenant) e a tabela
--  core.platform_config que parametriza o comportamento do
--  gating (Decisão 3 do PLANO.md).
--
--  Também cria a tabela core.tenant_modulos (catálogo de SKUs
--  contratadas por tenant) e o trigger de updated_at.
--
--  IMUTÁVEL após mergeada na main.
-- ════════════════════════════════════════════════════════════

BEGIN;

-- ─── core.set_updated_at() — trigger genérico ──────────────
CREATE OR REPLACE FUNCTION core.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION core.set_updated_at IS 'Trigger BEFORE UPDATE em qualquer tabela com coluna updated_at';

-- Aplica trigger em todas as tabelas core criadas na 001
CREATE TRIGGER trg_tenants_updated       BEFORE UPDATE ON core.tenants       FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();
CREATE TRIGGER trg_users_updated         BEFORE UPDATE ON core.users         FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();
CREATE TRIGGER trg_organizations_updated BEFORE UPDATE ON core.organizations FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();
CREATE TRIGGER trg_agents_updated        BEFORE UPDATE ON core.agents        FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ─── core.platform_config — Master parametriza ────────────
-- Decisão 3 do PLANO.md. Master configura comportamento global de gating.
CREATE TABLE core.platform_config (
  chave         TEXT PRIMARY KEY,
  valor         JSONB NOT NULL,
  descricao     TEXT,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by    UUID
);
COMMENT ON TABLE core.platform_config IS 'Configuração global de plataforma. Editável pelo Master via UI.';

ALTER TABLE core.platform_config ENABLE ROW LEVEL SECURITY;

-- Seeds iniciais (defaults conservadores)
INSERT INTO core.platform_config (chave, valor, descricao) VALUES
  ('master_full_access',          'true'::jsonb,                                              'Master da Expert vê todos os módulos de todos os tenants'),
  ('default_trial_days',           '14'::jsonb,                                               'Duração padrão de trial novo (dias)'),
  ('grace_period_days',            '5'::jsonb,                                                'Tolerância pós-vencimento antes de bloquear (dias)'),
  ('auto_suspend_on_unpaid',       'false'::jsonb,                                            'Suspende automaticamente após expires_at + grace'),
  ('notify_before_expire_days',    '7'::jsonb,                                                'Avisar usuário N dias antes de expirar'),
  ('block_message_html',           '"<p>Módulo não contratado. Fale com a Expert.</p>"'::jsonb,'HTML mostrado na tela /upgrade');

-- Helpers de leitura tipados
CREATE OR REPLACE FUNCTION core.platform_config_bool(p_chave TEXT) RETURNS BOOLEAN AS $$
  SELECT (valor #>> '{}')::BOOLEAN FROM core.platform_config WHERE chave = p_chave;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION core.platform_config_int(p_chave TEXT) RETURNS INTEGER AS $$
  SELECT (valor #>> '{}')::INTEGER FROM core.platform_config WHERE chave = p_chave;
$$ LANGUAGE SQL STABLE;

CREATE OR REPLACE FUNCTION core.platform_config_text(p_chave TEXT) RETURNS TEXT AS $$
  SELECT (valor #>> '{}')::TEXT FROM core.platform_config WHERE chave = p_chave;
$$ LANGUAGE SQL STABLE;

-- ─── core.tenant_modulos — SKUs contratadas por tenant ────
-- Cada linha = 1 SKU vendida ao tenant. Pacotes comerciais explodem
-- em N linhas individuais (Decisão 2).
CREATE TYPE core.modulo_status AS ENUM ('trial', 'active', 'suspended', 'cancelled');

CREATE TABLE core.tenant_modulos (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  modulo_slug     TEXT NOT NULL,                                    -- 'PAINEL_GERENCIAL', 'LEX_DISPUTA', etc.
  status          core.modulo_status NOT NULL DEFAULT 'trial',
  contracted_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  trial_ends_at   TIMESTAMPTZ,                                      -- NULL se status != 'trial'
  expires_at      TIMESTAMPTZ,                                      -- NULL = sem expiração
  override_until  TIMESTAMPTZ,                                      -- Master libera mesmo expirado/suspenso
  override_reason TEXT,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, modulo_slug)
);
COMMENT ON TABLE core.tenant_modulos IS 'Catálogo de SKUs contratadas por tenant. Coração do gating.';

CREATE INDEX tenant_modulos_tenant_idx ON core.tenant_modulos(tenant_id);
CREATE INDEX tenant_modulos_slug_idx   ON core.tenant_modulos(modulo_slug);

ALTER TABLE core.tenant_modulos ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_tenant_modulos_updated BEFORE UPDATE ON core.tenant_modulos
  FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();

-- ─── core.get_tenant_id() — lê JWT ────────────────────────
-- Espera claim 'tenant_id' no JWT. Fallback: busca em core.users por auth.uid().
CREATE OR REPLACE FUNCTION core.get_tenant_id()
RETURNS UUID AS $$
DECLARE
  v_from_jwt TEXT;
  v_from_db  UUID;
BEGIN
  -- Tenta JWT primeiro
  v_from_jwt := current_setting('request.jwt.claims', true)::json->>'tenant_id';
  IF v_from_jwt IS NOT NULL AND v_from_jwt <> '' THEN
    RETURN v_from_jwt::UUID;
  END IF;

  -- Fallback: busca em core.users
  IF auth.uid() IS NOT NULL THEN
    SELECT tenant_id INTO v_from_db FROM core.users WHERE id = auth.uid();
    RETURN v_from_db;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION core.get_tenant_id IS 'Retorna tenant_id do usuário corrente (JWT > core.users)';

-- ─── core.get_user_id() — alias de auth.uid() ─────────────
CREATE OR REPLACE FUNCTION core.get_user_id()
RETURNS UUID AS $$
  SELECT auth.uid();
$$ LANGUAGE SQL STABLE;

-- ─── core.is_master() — verifica se é equipe Expert ───────
CREATE OR REPLACE FUNCTION core.is_master()
RETURNS BOOLEAN AS $$
DECLARE
  v_master BOOLEAN;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;
  SELECT is_master INTO v_master FROM core.users WHERE id = auth.uid();
  RETURN COALESCE(v_master, FALSE);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION core.is_master IS 'TRUE se o usuário corrente é da equipe Expert (cross-tenant)';

-- ─── core.has_role(role) — RBAC ───────────────────────────
CREATE OR REPLACE FUNCTION core.has_role(p_role core.platform_role)
RETURNS BOOLEAN AS $$
DECLARE
  v_user_role core.platform_role;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;
  SELECT role INTO v_user_role FROM core.users WHERE id = auth.uid();
  RETURN v_user_role = p_role;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ─── core.has_role_or_above(role) — RBAC hierárquico ──────
-- Hierarquia: master > gestor > visualizador
CREATE OR REPLACE FUNCTION core.has_role_or_above(p_role core.platform_role)
RETURNS BOOLEAN AS $$
DECLARE
  v_user_role core.platform_role;
  v_user_rank INTEGER;
  v_required_rank INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;
  SELECT role INTO v_user_role FROM core.users WHERE id = auth.uid();

  v_user_rank := CASE v_user_role
    WHEN 'master'        THEN 3
    WHEN 'gestor'        THEN 2
    WHEN 'visualizador'  THEN 1
    ELSE 0
  END;

  v_required_rank := CASE p_role
    WHEN 'master'        THEN 3
    WHEN 'gestor'        THEN 2
    WHEN 'visualizador'  THEN 1
    ELSE 0
  END;

  RETURN v_user_rank >= v_required_rank;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ═══════════════════════════════════════════════════════════
--  core.has_module(slug) — CORAÇÃO DO GATING
-- ═══════════════════════════════════════════════════════════
--  Decide se o tenant corrente pode acessar uma SKU.
--  Verifica em ordem:
--    1. Master da Expert + master_full_access = liberado
--    2. Override manual (override_until > now)
--    3. Status active não-expirado
--    4. Trial não-expirado
--    5. Período de graça pós-vencimento (config)
--  Se nada bate, retorna FALSE.
-- ═══════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION core.has_module(p_slug TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  v_row    core.tenant_modulos%ROWTYPE;
  v_now    TIMESTAMPTZ := now();
  v_grace  INTEGER;
BEGIN
  -- 1. Master da Expert com flag global ativada
  IF core.is_master() AND core.platform_config_bool('master_full_access') THEN
    RETURN TRUE;
  END IF;

  -- Carrega linha do tenant atual para esta SKU
  SELECT * INTO v_row
    FROM core.tenant_modulos
   WHERE tenant_id   = core.get_tenant_id()
     AND modulo_slug = p_slug;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  -- 2. Override manual válido
  IF v_row.override_until IS NOT NULL AND v_row.override_until > v_now THEN
    RETURN TRUE;
  END IF;

  -- 3. Status active não-expirado
  IF v_row.status = 'active' AND (v_row.expires_at IS NULL OR v_row.expires_at > v_now) THEN
    RETURN TRUE;
  END IF;

  -- 4. Trial não-expirado
  IF v_row.status = 'trial' AND v_row.trial_ends_at IS NOT NULL AND v_row.trial_ends_at > v_now THEN
    RETURN TRUE;
  END IF;

  -- 5. Período de graça pós-vencimento (parametrizável)
  IF v_row.status = 'active' AND v_row.expires_at IS NOT NULL THEN
    v_grace := core.platform_config_int('grace_period_days');
    IF v_row.expires_at + (v_grace || ' days')::INTERVAL > v_now THEN
      RETURN TRUE;
    END IF;
  END IF;

  -- Caiu fora de tudo
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION core.has_module IS 'Decide se tenant corrente acessa a SKU. Coração do gating (Decisão 3).';

-- ─── core.handle_new_user() — provisionamento Auth → core.users ──
-- Trigger em auth.users que cria perfil em core.users.
-- O tenant_id e role devem ser passados via raw_user_meta_data ao
-- convidar o usuário pela tela /admin/usuarios.
CREATE OR REPLACE FUNCTION core.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_tenant_id UUID;
  v_role      core.platform_role;
  v_full_name TEXT;
BEGIN
  v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  v_role      := COALESCE((NEW.raw_user_meta_data->>'role')::core.platform_role, 'visualizador');
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email);

  -- Se não veio tenant_id no meta, não cria perfil — Master tem que vincular depois.
  IF v_tenant_id IS NULL THEN
    RETURN NEW;
  END IF;

  INSERT INTO core.users (id, tenant_id, full_name, email, role)
  VALUES (NEW.id, v_tenant_id, v_full_name, NEW.email, v_role)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION core.handle_new_user();

-- ─── Policies RLS das tabelas core (usando os helpers acima) ──

-- core.tenants
CREATE POLICY tenants_select ON core.tenants FOR SELECT
  USING (id = core.get_tenant_id() OR core.is_master());
CREATE POLICY tenants_insert ON core.tenants FOR INSERT
  WITH CHECK (core.is_master());
CREATE POLICY tenants_update ON core.tenants FOR UPDATE
  USING (core.is_master())
  WITH CHECK (core.is_master());

-- core.users
CREATE POLICY users_select ON core.users FOR SELECT
  USING (tenant_id = core.get_tenant_id() OR core.is_master());
CREATE POLICY users_insert ON core.users FOR INSERT
  WITH CHECK (core.is_master() OR (tenant_id = core.get_tenant_id() AND core.has_role_or_above('gestor')));
CREATE POLICY users_update ON core.users FOR UPDATE
  USING (id = auth.uid() OR core.is_master() OR (tenant_id = core.get_tenant_id() AND core.has_role_or_above('gestor')))
  WITH CHECK (tenant_id = core.get_tenant_id() OR core.is_master());

-- core.organizations
CREATE POLICY organizations_select ON core.organizations FOR SELECT
  USING (tenant_id = core.get_tenant_id() OR core.is_master());
CREATE POLICY organizations_modify ON core.organizations FOR ALL
  USING (core.is_master() OR (tenant_id = core.get_tenant_id() AND core.has_role_or_above('gestor')))
  WITH CHECK (tenant_id = core.get_tenant_id() OR core.is_master());

-- core.agents
CREATE POLICY agents_select ON core.agents FOR SELECT
  USING (tenant_id = core.get_tenant_id() OR core.is_master());
CREATE POLICY agents_modify ON core.agents FOR ALL
  USING (core.is_master() OR (tenant_id = core.get_tenant_id() AND core.has_role_or_above('gestor')))
  WITH CHECK (tenant_id = core.get_tenant_id() OR core.is_master());

-- core.audit_log (read-only para usuários do tenant)
CREATE POLICY audit_log_select ON core.audit_log FOR SELECT
  USING (tenant_id = core.get_tenant_id() OR core.is_master());
-- INSERT só via SECURITY DEFINER (triggers); sem policy aberta
-- UPDATE/DELETE: bloqueado (sem policy = recusa)

-- core.tenant_modulos (Master gerencia; tenant lê o seu)
CREATE POLICY tenant_modulos_select ON core.tenant_modulos FOR SELECT
  USING (tenant_id = core.get_tenant_id() OR core.is_master());
CREATE POLICY tenant_modulos_modify ON core.tenant_modulos FOR ALL
  USING (core.is_master())
  WITH CHECK (core.is_master());

-- core.platform_config (somente Master)
CREATE POLICY platform_config_select ON core.platform_config FOR SELECT
  USING (TRUE);  -- todo logado pode ler defaults; se quiser restringir, troca por core.is_master()
CREATE POLICY platform_config_modify ON core.platform_config FOR ALL
  USING (core.is_master())
  WITH CHECK (core.is_master());

COMMIT;
