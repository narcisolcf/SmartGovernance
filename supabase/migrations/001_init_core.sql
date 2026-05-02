-- ════════════════════════════════════════════════════════════
--  Migration 001 — Init Core
-- ════════════════════════════════════════════════════════════
--  Cria os 3 schemas do SmartGovernance (core, painel, lex)
--  e as tabelas centrais do schema core.
--
--  IMUTÁVEL após mergeada na main. Correções via nova migration.
--  Ver CONVENTIONS.md §4.
-- ════════════════════════════════════════════════════════════

BEGIN;

-- ─── Extensões ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Schemas ────────────────────────────────────────────────
CREATE SCHEMA IF NOT EXISTS core;
CREATE SCHEMA IF NOT EXISTS painel;
CREATE SCHEMA IF NOT EXISTS lex;

COMMENT ON SCHEMA core   IS 'Schema compartilhado: tenants, users, organizations, agents, gating';
COMMENT ON SCHEMA painel IS 'Módulo Painel Gerencial (SKU: PAINEL_GERENCIAL)';
COMMENT ON SCHEMA lex    IS 'Módulo LexArena (SKUs: LEX_FASE_INTERNA, LEX_DISPUTA, LEX_RECURSOS, LEX_CONTRATOS, LEX_EXECUCAO)';

-- ─── ENUMs do core ──────────────────────────────────────────
CREATE TYPE core.entity_status AS ENUM ('active', 'inactive', 'suspended', 'archived');
CREATE TYPE core.org_sphere AS ENUM ('municipal', 'estadual', 'federal', 'internacional');

-- 3 papéis canônicos para o MVP. Pode estender via nova migration.
-- master      = equipe Expert (cross-tenant via core.is_master())
-- gestor      = gestor da secretaria (CRUD limitado ao seu departamento)
-- visualizador= prefeito, controle interno, secretário (read-only consolidado)
CREATE TYPE core.platform_role AS ENUM ('master', 'gestor', 'visualizador');

-- ─── core.tenants ──────────────────────────────────────────
-- Unidade primária de isolamento. 1 tenant = 1 município.
CREATE TABLE core.tenants (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,             -- ex: "crato-ce"
  cnpj        TEXT,
  uf          CHAR(2),                          -- "CE", "SP", etc.
  status      core.entity_status NOT NULL DEFAULT 'active',
  metadata    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE core.tenants IS 'Municípios atendidos pelo SmartGovernance';

-- ─── core.users ────────────────────────────────────────────
-- Perfil estendido de auth.users. id = auth.users.id (mesmo UUID).
CREATE TABLE core.users (
  id          UUID PRIMARY KEY,                  -- = auth.users.id
  tenant_id   UUID NOT NULL REFERENCES core.tenants(id) ON DELETE RESTRICT,
  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  phone       TEXT,
  role        core.platform_role NOT NULL DEFAULT 'visualizador',
  is_master   BOOLEAN NOT NULL DEFAULT FALSE,    -- Equipe Expert (cross-tenant)
  status      core.entity_status NOT NULL DEFAULT 'active',
  metadata    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE core.users IS 'Perfil estendido de auth.users; tenant_id define visibilidade';
COMMENT ON COLUMN core.users.is_master IS 'TRUE = equipe Expert (cross-tenant). FALSE = usuário do tenant.';

CREATE INDEX users_tenant_idx ON core.users(tenant_id);
CREATE INDEX users_role_idx   ON core.users(role) WHERE status = 'active';

-- ─── core.organizations ────────────────────────────────────
-- Secretarias / órgãos do tenant. Hierárquico via parent_id.
CREATE TABLE core.organizations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  parent_id       UUID REFERENCES core.organizations(id) ON DELETE SET NULL,
  name            TEXT NOT NULL,                 -- "Secretaria de Obras"
  sigla           TEXT,                          -- "SOBRAS"
  sphere          core.org_sphere NOT NULL DEFAULT 'municipal',
  status          core.entity_status NOT NULL DEFAULT 'active',
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE core.organizations IS 'Secretarias e órgãos do município (hierárquico)';

CREATE INDEX organizations_tenant_idx ON core.organizations(tenant_id);
CREATE INDEX organizations_parent_idx ON core.organizations(parent_id);

-- ─── core.agents ───────────────────────────────────────────
-- Servidores (pessoas físicas vinculadas a uma organização).
-- CPF é único por tenant (mesmo CPF pode existir em municípios diferentes).
CREATE TABLE core.agents (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES core.organizations(id) ON DELETE SET NULL,
  cpf             TEXT NOT NULL,
  full_name       TEXT NOT NULL,
  email           TEXT,
  phone           TEXT,
  position        TEXT,                          -- cargo descritivo
  status          core.entity_status NOT NULL DEFAULT 'active',
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, cpf)
);
COMMENT ON TABLE core.agents IS 'Servidores referenciados pelo sistema (CPF é chave canônica)';

CREATE INDEX agents_tenant_idx       ON core.agents(tenant_id);
CREATE INDEX agents_organization_idx ON core.agents(organization_id);

-- ─── core.audit_log ────────────────────────────────────────
-- Append-only. Toda alteração relevante registra aqui.
CREATE TABLE core.audit_log (
  id            BIGSERIAL PRIMARY KEY,
  tenant_id     UUID,                            -- nullable: ações de master cross-tenant
  user_id       UUID,
  action        TEXT NOT NULL,                   -- 'INSERT' | 'UPDATE' | 'DELETE' | 'LOGIN' | etc.
  entity_type   TEXT NOT NULL,                   -- 'core.users' | 'painel.instrumentos' etc.
  entity_id     TEXT,                            -- ID da entidade (texto para suportar UUID e bigint)
  before_state  JSONB,
  after_state   JSONB,
  ip_address    INET,
  user_agent    TEXT,
  occurred_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE core.audit_log IS 'Auditoria append-only. Não admite UPDATE nem DELETE em produção.';

CREATE INDEX audit_log_tenant_time_idx ON core.audit_log(tenant_id, occurred_at DESC);
CREATE INDEX audit_log_entity_idx      ON core.audit_log(entity_type, entity_id);

-- ─── RLS: ativar nas tabelas (policies vêm na 002 após helpers) ──
ALTER TABLE core.tenants       ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.users         ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.agents        ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.audit_log     ENABLE ROW LEVEL SECURITY;

-- (Sem policies neste arquivo. Migration 002 cria os helpers e
--  migration 003+ aplicam policies usando esses helpers.)

COMMIT;
