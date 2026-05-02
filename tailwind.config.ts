import type { Config } from "tailwindcss";

// ─────────────────────────────────────────────────────
// SmartGovernance · Design Tokens
// ─────────────────────────────────────────────────────
// Tokens centralizados aqui. Toda a plataforma adota a
// identidade dark institucional consagrada no documento
// de arquitetura.
//
// Mudança de paleta = mudança apenas neste arquivo.
// ─────────────────────────────────────────────────────
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Fundo institucional dark
        midnight: {
          DEFAULT: "#080F21", // fundo principal da marca
          deep: "#0A0F1F",    // ainda mais profundo (camadas internas)
          surface: "#0F172A", // cards e inputs sobre o fundo
        },
        // Accent primário (ciano)
        cyan: {
          50: "#E0F7FF",
          200: "#67E8F9",
          400: "#22D3EE", // accent principal
          600: "#0891B2",
        },
        // Accent secundário (violeta)
        violet: {
          200: "#C4B5FD",
          400: "#A78BFA", // accent principal
          600: "#7C3AED",
        },
        // Verde de sistema operante
        operate: "#22C55E",
        // Tons neutros do sistema (slate)
        ink: {
          DEFAULT: "#F1F5F9",   // texto principal sobre dark
          muted:   "#CBD5E1",   // texto secundário
          dim:     "#94A3B8",   // texto terciário/captions
          fade:    "#64748B",   // dim para uppercase/eyebrows
          line:    "#334155",   // divisórias
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #22D3EE 0%, #A78BFA 100%)",
        "brand-text":
          "linear-gradient(90deg, #22D3EE, #A78BFA)",
      },
      boxShadow: {
        glow: "0 0 20px rgba(34,211,238,0.5)",
        "glow-lg":
          "0 8px 24px rgba(34,211,238,0.35), 0 0 0 1px rgba(34,211,238,0.4)",
      },
      animation: {
        "spin-slow": "spin 18s linear infinite",
        "spin-reverse": "spin 12s linear infinite reverse",
        "spin-very-slow": "spin 30s linear infinite",
        float: "float 5s ease-in-out infinite alternate",
        "pulse-glow": "pulseGlow 3.5s ease-in-out infinite",
      },
      keyframes: {
        float: {
          from: { transform: "translateY(-6px)", opacity: "0.3" },
          to: { transform: "translateY(6px)", opacity: "0.85" },
        },
        pulseGlow: {
          "0%, 100%": {
            boxShadow:
              "0 0 40px rgba(34,211,238,0.4), inset 0 0 30px rgba(34,211,238,0.55)",
          },
          "50%": {
            boxShadow:
              "0 0 60px rgba(34,211,238,0.7), inset 0 0 40px rgba(34,211,238,0.75)",
          },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
