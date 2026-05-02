import { NavLink } from "react-router-dom";

// ─────────────────────────────────────────────────────
// SmartGovernance · BottomNav (mobile)
// ─────────────────────────────────────────────────────
// Barra de navegação fixa no rodapé. Aparece apenas em
// telas < lg (1024px), substituindo a Sidebar.
//
// 5 abas correspondentes às rotas ativas do MVP. Cada
// aba destaca o item ativo com cor ciano.
// ─────────────────────────────────────────────────────

interface NavTab {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

const ICON_PROPS = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const TABS: NavTab[] = [
  {
    to: "/dashboard",
    label: "Painel",
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M3 12l9-9 9 9M5 10v10h14V10" />
      </svg>
    ),
  },
  {
    to: "/instrumentos",
    label: "Instrumentos",
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
        <path d="M14 3v6h6" />
      </svg>
    ),
  },
  {
    to: "/alertas",
    label: "Alertas",
    badge: 3,
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M12 2a8 8 0 00-8 8c0 5 4 8 4 11h8c0-3 4-6 4-11a8 8 0 00-8-8z" />
        <path d="M9 21h6" />
      </svg>
    ),
  },
  {
    to: "/diagnostico",
    label: "Diagnóstico",
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M21 15a4 4 0 01-4 4H7l-4 4V5a4 4 0 014-4h10a4 4 0 014 4z" />
      </svg>
    ),
  },
  {
    to: "/welcome",
    label: "Início",
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
];

export function BottomNav() {
  return (
    <nav
      className="
        lg:hidden
        fixed bottom-0 inset-x-0 z-30
        bg-midnight-surface/95 backdrop-blur-lg
        border-t border-white/8
      "
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
      aria-label="Navegação principal"
    >
      <ul className="grid grid-cols-5 gap-1 p-1.5">
        {TABS.map((tab) => (
          <li key={tab.to}>
            <NavLink
              to={tab.to}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-1 px-1 py-2 rounded-lg text-[10px] transition-colors min-h-[52px] ${
                  isActive
                    ? "text-cyan-200 bg-cyan-400/8"
                    : "text-ink-fade hover:text-ink-dim"
                }`
              }
              aria-label={tab.label}
            >
              <div className="relative">
                {tab.icon}
                {tab.badge && tab.badge > 0 && (
                  <span
                    className="
                      absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1
                      grid place-items-center
                      rounded-full bg-red-500 text-white text-[9px] font-semibold
                      border-[1.5px] border-midnight-surface
                    "
                  >
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="leading-none">{tab.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
