import React from "react";
import { useNavigate } from "react-router-dom";

// ─────────────────────────────────────────────────────────
// SmartGovernance · Splash (Landing + Login)
// ─────────────────────────────────────────────────────────
// Conversão fiel do mockup design/SmartGovernance-B.html.
// Layout: 2 colunas (desktop) — hero à esquerda, login à direita.
// Mantém inline styles do mockup para fidelidade pixel-perfect.
//
// Migração planejada para Tailwind tokens: Etapa 4 (Shell).
// Plug com Supabase Auth no botão "Acessar plataforma": Etapa 3.
// Por ora, o botão redireciona para /welcome (mock).
// ─────────────────────────────────────────────────────────

const HERO_BG = "/assets/hero-bg.png"; // opcional — sem a imagem o gradiente abaixo já cobre
const TAGLINE =
  "Governança de processos inteligente para o Poder Público — da ideia à execução e entrega.";

// ── Glyphs ────────────────────────────────────────────────
const Glyph = {
  shield: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
      <path d="M9 12l2.2 2.2L15 10.5" />
    </svg>
  ),
  flow: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="6" height="6" rx="1" />
      <rect x="15" y="14" width="6" height="6" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
      <path d="M9 7h3M12 12h3M15 17H9" />
    </svg>
  ),
  chart: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20V8M10 20V4M16 20v-9M22 20H2" />
    </svg>
  ),
  spark: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  lock: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  ),
  user: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  ),
  arrow: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
};

// ── Particles ─────────────────────────────────────────────
interface ParticlesProps {
  count?: number;
  color?: string;
}

function Particles({ count = 40, color = "#a78bfa" }: ParticlesProps) {
  const dots = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 1 + Math.random() * 2.5,
        delay: Math.random() * 6,
        duration: 4 + Math.random() * 6,
        opacity: 0.3 + Math.random() * 0.5,
      })),
    [count]
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {dots.map((d) => (
        <div
          key={d.id}
          style={{
            position: "absolute",
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: d.size,
            height: d.size,
            borderRadius: "50%",
            background: color,
            boxShadow: `0 0 ${d.size * 4}px ${color}`,
            opacity: d.opacity,
            animation: `sg-float ${d.duration}s ease-in-out ${d.delay}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

// ── HoloOrb (versão Splash com spokes) ────────────────────
interface HoloOrbSplashProps {
  size?: number;
  withSpokes?: boolean;
}

function HoloOrbSplash({ size = 200, withSpokes = false }: HoloOrbSplashProps) {
  const cyan = "#22d3ee";
  const violet = "#a78bfa";
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div
        style={{
          position: "absolute",
          inset: -size * 0.15,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${cyan}44 0%, transparent 60%)`,
          filter: "blur(8px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `1px dashed ${cyan}cc`,
          animation: "sg-spin 18s linear infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: size * 0.07,
          borderRadius: "50%",
          border: `1px dashed ${violet}aa`,
          animation: "sg-spin 12s linear infinite reverse",
        }}
      />
      <svg
        viewBox="0 0 100 100"
        style={{ position: "absolute", inset: size * 0.13, animation: "sg-spin 30s linear infinite" }}
      >
        {Array.from({ length: 60 }).map((_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const r1 = 48;
          const r2 = i % 5 === 0 ? 42 : 45;
          return (
            <line
              key={i}
              x1={50 + Math.cos(a) * r1}
              y1={50 + Math.sin(a) * r1}
              x2={50 + Math.cos(a) * r2}
              y2={50 + Math.sin(a) * r2}
              stroke={i % 5 === 0 ? cyan : "#67e8f9"}
              strokeWidth={i % 5 === 0 ? 1.2 : 0.6}
              opacity={i % 5 === 0 ? 1 : 0.5}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: size * 0.22,
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 35% 30%, rgba(34,211,238,0.35), rgba(15,23,42,0.85) 70%)",
          border: `1px solid ${cyan}88`,
          boxShadow: `0 0 40px ${cyan}66, inset 0 0 30px ${cyan}55`,
          display: "grid",
          placeItems: "center",
          color: "#e0f7ff",
          animation: "sg-pulse 3.5s ease-in-out infinite",
        }}
      >
        <div style={{ filter: "drop-shadow(0 0 8px #22d3ee)" }}>
          <svg
            width={size * 0.32}
            height={size * 0.32}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="9" r="6" />
            <path d="M9 14l-2 7 5-3 5 3-2-7" />
            <path d="M9.5 9l2 2L15 7.5" />
          </svg>
        </div>
      </div>
      {withSpokes && (
        <svg
          viewBox="-50 -50 100 100"
          style={{
            position: "absolute",
            inset: -size * 0.4,
            width: size * 1.8,
            height: size * 1.8,
            pointerEvents: "none",
          }}
        >
          {[0, 60, 120, 180, 240, 300].map((deg, i) => {
            const a = (deg * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 28}
                y1={Math.sin(a) * 28}
                x2={Math.cos(a) * 46}
                y2={Math.sin(a) * 46}
                stroke="#67e8f9"
                strokeWidth="0.4"
                strokeDasharray="1 1"
                opacity="0.7"
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}

// ── Brand (variante Splash com inline styles) ─────────────
function BrandSplash() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 9,
          background: "linear-gradient(135deg, #22d3ee 0%, #a78bfa 100%)",
          display: "grid",
          placeItems: "center",
          color: "#0f172a",
          boxShadow: "0 0 20px rgba(34,211,238,0.5)",
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
          <path d="M9 12l2.2 2.2L15 10.5" />
        </svg>
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 17,
            fontWeight: 600,
            color: "#f1f5f9",
            letterSpacing: -0.3,
          }}
        >
          Smart<span style={{ color: "#67e8f9" }}>Governance</span>
        </span>
        <span
          style={{
            fontSize: 10,
            letterSpacing: 1.5,
            color: "#64748b",
            textTransform: "uppercase",
          }}
        >
          Governança de processos
        </span>
      </div>
    </div>
  );
}

// ── Field (input com ícone e label) ───────────────────────
interface FieldProps {
  icon: React.ReactNode;
  placeholder: string;
  type?: string;
  label?: string;
}

function Field({ icon, placeholder, type = "text", label }: FieldProps) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label
          style={{
            display: "block",
            fontSize: 12,
            color: "#94a3b8",
            marginBottom: 6,
            fontWeight: 500,
          }}
        >
          {label}
        </label>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 14px",
          background: "rgba(15,23,42,0.6)",
          border: "1px solid rgba(148,163,184,0.18)",
          borderRadius: 10,
          color: "#e2e8f0",
        }}
      >
        <span style={{ color: "#67e8f9" }}>{icon}</span>
        <input
          type={type}
          placeholder={placeholder}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#f1f5f9",
            fontSize: 14,
            fontFamily: "inherit",
          }}
        />
      </div>
    </div>
  );
}

// ── FeatureRow ────────────────────────────────────────────
interface FeatureRowProps {
  glyph: React.ReactNode;
  title: string;
  desc: string;
}

function FeatureRow({ glyph, title, desc }: FeatureRowProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "10px 14px",
        background: "rgba(15,23,42,0.45)",
        border: "1px solid rgba(103,232,249,0.15)",
        borderRadius: 12,
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 9,
          background: "rgba(34,211,238,0.15)",
          border: "1px solid rgba(34,211,238,0.4)",
          display: "grid",
          placeItems: "center",
          color: "#67e8f9",
          flexShrink: 0,
        }}
      >
        {glyph}
      </div>
      <div>
        <div style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 500, marginBottom: 1 }}>
          {title}
        </div>
        <div style={{ fontSize: 12, color: "#94a3b8" }}>{desc}</div>
      </div>
    </div>
  );
}

// ── Styles compartilhados ─────────────────────────────────
const navLink: React.CSSProperties = {
  color: "inherit",
  textDecoration: "none",
  cursor: "pointer",
  transition: "color 0.2s",
};
const taglineStyle: React.CSSProperties = {
  fontSize: 16,
  color: "#cbd5e1",
  lineHeight: 1.5,
  margin: 0,
};
const ctaPrimary: React.CSSProperties = {
  width: "100%",
  padding: "13px 18px",
  borderRadius: 10,
  border: "none",
  cursor: "pointer",
  background: "linear-gradient(90deg, #22d3ee, #a78bfa)",
  color: "#0f172a",
  fontSize: 14,
  fontWeight: 600,
  fontFamily: "inherit",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  boxShadow:
    "0 8px 24px rgba(34,211,238,0.35), 0 0 0 1px rgba(34,211,238,0.4)",
  transition: "transform 0.15s",
};
const ctaSecondary: React.CSSProperties = {
  width: "100%",
  padding: "12px 18px",
  borderRadius: 10,
  border: "1px solid rgba(148,163,184,0.25)",
  cursor: "pointer",
  background: "rgba(15,23,42,0.6)",
  color: "#f1f5f9",
  fontSize: 14,
  fontWeight: 500,
  fontFamily: "inherit",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
};
const tab: React.CSSProperties = {
  flex: 1,
  padding: "9px 12px",
  borderRadius: 8,
  border: "none",
  background: "transparent",
  color: "#94a3b8",
  fontSize: 12,
  fontWeight: 500,
  fontFamily: "inherit",
  cursor: "pointer",
};
const tabActive: React.CSSProperties = {
  background: "rgba(34,211,238,0.15)",
  color: "#67e8f9",
  border: "1px solid rgba(34,211,238,0.3)",
};
const checkbox: React.CSSProperties = {
  width: 14,
  height: 14,
  borderRadius: 4,
  border: "1px solid #475569",
  background: "rgba(15,23,42,0.6)",
};

// ─────────────────────────────────────────────────────────
// Splash — componente principal
// ─────────────────────────────────────────────────────────
export default function Splash() {
  const navigate = useNavigate();

  // Em fase futura: chamar supabase.auth.signInWithPassword(...)
  // Por ora, redireciona direto para /welcome (modo mock).
  function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    navigate("/welcome");
  }

  return (
    <>
      {/* Keyframes do mockup */}
      <style>{`
        @keyframes sg-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes sg-pulse {
          0%, 100% { box-shadow: 0 0 40px rgba(34,211,238,0.4), inset 0 0 30px rgba(34,211,238,0.55); }
          50%      { box-shadow: 0 0 60px rgba(34,211,238,0.7), inset 0 0 40px rgba(34,211,238,0.75); }
        }
        @keyframes sg-float {
          from { transform: translateY(-6px); opacity: 0.3; }
          to   { transform: translateY(6px); opacity: 0.85; }
        }
      `}</style>

      <div
        style={{
          width: "100%",
          minHeight: "100vh",
          position: "relative",
          overflow: "hidden",
          background: "#080f21",
          fontFamily: "'Inter', system-ui, sans-serif",
          color: "#e2e8f0",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            gridTemplateColumns: "1.15fr 1fr",
          }}
        >
          {/* ═══════════════════════════════════════════════
              LEFT — hero + brand + headline + features
              ═══════════════════════════════════════════════ */}
          <div style={{ position: "relative", overflow: "hidden" }}>
            {/* hero background image (fallback se imagem não existir: o gradiente abaixo cobre) */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `url(${HERO_BG})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                filter: "saturate(0.85) brightness(0.55) contrast(1.05)",
              }}
            />
            {/* gradient overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(135deg, rgba(76,29,149,0.6), rgba(8,145,178,0.35) 50%, rgba(8,15,33,0.85))",
              }}
            />
            {/* hex pattern */}
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15 }}>
              <defs>
                <pattern id="hex" width="40" height="46" patternUnits="userSpaceOnUse">
                  <polygon
                    points="20,2 38,12 38,34 20,44 2,34 2,12"
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth="0.6"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#hex)" />
            </svg>
            <Particles count={35} color="#67e8f9" />

            <div
              style={{
                position: "relative",
                height: "100%",
                padding: "48px 56px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                color: "#e2e8f0",
              }}
            >
              <BrandSplash />

              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 32, alignItems: "center" }}>
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      letterSpacing: 3,
                      color: "#67e8f9",
                      textTransform: "uppercase",
                      marginBottom: 16,
                    }}
                  >
                    Governança · Inteligência · Execução
                  </div>
                  <h1
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 72,
                      lineHeight: 0.98,
                      fontWeight: 600,
                      margin: 0,
                      color: "#f8fafc",
                      letterSpacing: -2.2,
                      textShadow: "0 0 40px rgba(34,211,238,0.35)",
                    }}
                  >
                    Smart
                    <span
                      style={{
                        background: "linear-gradient(90deg, #22d3ee, #a78bfa)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      Governance
                    </span>
                  </h1>
                  <div
                    style={{
                      marginTop: 14,
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 22,
                      fontWeight: 500,
                      color: "#cbd5e1",
                      letterSpacing: -0.3,
                    }}
                  >
                    Da ideia <span style={{ color: "#67e8f9" }}>à entrega.</span>
                  </div>
                  <p style={{ ...taglineStyle, maxWidth: 460, marginTop: 16, textAlign: "left" }}>
                    {TAGLINE}
                  </p>
                </div>
                <HoloOrbSplash size={200} withSpokes />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <FeatureRow
                  glyph={Glyph.chart}
                  title="Dashboards em tempo real"
                  desc="KPIs de processos, prazos e desempenho"
                />
                <FeatureRow
                  glyph={Glyph.flow}
                  title="Mapeamento de gargalos"
                  desc="Identifique entraves antes que afetem o cidadão"
                />
                <FeatureRow
                  glyph={Glyph.spark}
                  title="Fluxo melhorado"
                  desc="Da concepção à execução e entrega final"
                />
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════
              RIGHT — login
              ═══════════════════════════════════════════════ */}
          <div
            style={{
              position: "relative",
              background:
                "radial-gradient(ellipse at top, rgba(76,29,149,0.5), rgba(8,15,33,1) 70%)",
              display: "flex",
              flexDirection: "column",
              padding: "40px 56px",
            }}
          >
            <Particles count={20} color="#a78bfa" />

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 22, fontSize: 13, color: "#94a3b8" }}>
              <a style={navLink}>Suporte</a>
              <a style={navLink}>Sobre</a>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    background: "#22c55e",
                    boxShadow: "0 0 8px #22c55e",
                  }}
                />
                Operante
              </span>
            </div>

            <div style={{ flex: 1, display: "grid", placeItems: "center", position: "relative", zIndex: 2 }}>
              <form onSubmit={handleSignIn} style={{ width: "100%", maxWidth: 420 }}>
                <div style={{ marginBottom: 32 }}>
                  <div
                    style={{
                      fontSize: 11,
                      letterSpacing: 3,
                      color: "#67e8f9",
                      textTransform: "uppercase",
                      marginBottom: 10,
                    }}
                  >
                    Acesso institucional
                  </div>
                  <h2
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 36,
                      fontWeight: 600,
                      color: "#f8fafc",
                      margin: 0,
                      letterSpacing: -0.5,
                    }}
                  >
                    Bem-vindo de volta
                  </h2>
                  <p style={{ color: "#94a3b8", margin: "8px 0 0", fontSize: 14 }}>
                    Use suas credenciais para acessar a plataforma
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 4,
                    padding: 4,
                    background: "rgba(15,23,42,0.6)",
                    border: "1px solid rgba(148,163,184,0.15)",
                    borderRadius: 12,
                    marginBottom: 22,
                  }}
                >
                  <button type="button" style={{ ...tab, ...tabActive }}>
                    Senha
                  </button>
                  <button type="button" style={tab}>
                    Certificado A3
                  </button>
                  <button type="button" style={tab}>
                    SSO Gov.br
                  </button>
                </div>

                <Field
                  icon={Glyph.user}
                  placeholder="seu.nome@orgao.gov.br"
                  label="E-mail institucional"
                />
                <Field
                  icon={Glyph.lock}
                  placeholder="••••••••••••"
                  type="password"
                  label="Senha"
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    margin: "4px 0 22px",
                    fontSize: 13,
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "#cbd5e1",
                      cursor: "pointer",
                    }}
                  >
                    <span style={checkbox} /> Manter conectado
                  </label>
                  <a style={{ ...navLink, color: "#67e8f9" }}>Esqueci minha senha</a>
                </div>

                <button type="submit" style={ctaPrimary}>
                  Acessar plataforma {Glyph.arrow}
                </button>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    margin: "24px 0",
                    color: "#475569",
                    fontSize: 12,
                  }}
                >
                  <span
                    style={{
                      flex: 1,
                      height: 1,
                      background: "linear-gradient(90deg, transparent, #334155, transparent)",
                    }}
                  />
                  ou
                  <span
                    style={{
                      flex: 1,
                      height: 1,
                      background: "linear-gradient(90deg, transparent, #334155, transparent)",
                    }}
                  />
                </div>

                <button type="button" style={ctaSecondary}>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 4,
                      background: "#1351b4",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 10,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    gov
                  </span>
                  Continuar com Gov.br
                </button>
              </form>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748b" }}>
              <span>© 2026 SmartGovernance · Poder Público</span>
              <span>v2.4.1 · LGPD compliant</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
