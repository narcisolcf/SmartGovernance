import { NavLink } from "react-router-dom";
import { Brand } from "./Brand";

// ─────────────────────────────────────────────────────
// SmartGovernance · Sidebar (desktop)
// ─────────────────────────────────────────────────────
// Navegação lateral fixa. Aparece apenas em telas
// >= lg (1024px). No mobile a navegação acontece via
// BottomNav (componente separado).
//
// Estrutura:
//   - Brand no topo
//   - 5 rotas ativas do MVP
//   - Seção "Em breve" com módulos futuros
//   - Footer institucional
// ─────────────────────────────────────────────────────

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  active?: boolean; // exibe dot ciano quando true
  disabled?: boolean;
}

const ICON_PROPS = {
  width: 17,
  height: 17,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard",
    label: "Painel",
    active: true,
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
        <path d="M9 14h6M9 18h4" />
      </svg>
    ),
  },
  {
    to: "/linha-do-tempo",
    label: "Linha do tempo",
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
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
        <path d="M9 10h6M9 14h4" />
      </svg>
    ),
  },
];

const SOON_ITEMS: NavItem[] = [
  {
    to: "#",
    label: "Integridade",
    badge: "soon",
    disabled: true,
    icon: (
      <svg {...ICON_PROPS} strokeWidth={1.6}>
        <path d="M9 11l3 3 8-8" />
        <path d="M21 12v6a3 3 0 01-3 3H6a3 3 0 01-3-3V6a3 3 0 013-3h11" />
      </svg>
    ),
  },
  {
    to: "#",
    label: "Estratégia",
    badge: "soon",
    disabled: true,
    icon: (
      <svg {...ICON_PROPS} strokeWidth={1.6}>
        <path d="M3 3v18h18" />
        <path d="M7 14l4-4 4 4 5-7" />
      </svg>
    ),
  },
  {
    to: "/configuracoes",
    label: "Configurações",
    disabled: true,
    icon: (
      <svg {...ICON_PROPS} strokeWidth={1.6}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
      </svg>
    ),
  },
];

export function Sidebar() {
  return (
    <aside
      className="
        hidden lg:flex
        w-60 shrink-0
        flex-col gap-7
        sticky top-0 h-screen
        px-4 py-5
        bg-midnight-surface/40 backdrop-blur
        border-r border-white/5
      "
    >
      {/* Brand */}
      <div className="px-1">
        <Brand responsiveTagline={false} />
      </div>

      {/* Navegação */}
      <nav className="flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => (
          <SidebarLink key={item.to} item={item} />
        ))}

        <div className="mt-4 mb-1 px-3 text-[10px] uppercase tracking-[0.16em] text-ink-fade font-medium">
          Em breve
        </div>

        {SOON_ITEMS.map((item) => (
          <SidebarLink key={item.label} item={item} />
        ))}
      </nav>

      {/* Footer institucional */}
      <div className="mt-auto px-1 text-[10.5px] text-ink-fade leading-relaxed">
        <div className="text-ink-dim font-medium">SmartGovernance · v0.1.0</div>
        <div>Expert Assessoria</div>
        <div>© 2026 · LGPD compliant</div>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────
// Subcomponente: link da sidebar
// ─────────────────────────────────────────────────────
function SidebarLink({ item }: { item: NavItem }) {
  if (item.disabled) {
    return (
      <div
        className="
          flex items-center gap-3 px-3 py-2.5 rounded-lg
          text-ink-fade opacity-60 cursor-not-allowed text-[13.5px]
        "
        aria-disabled="true"
      >
        {item.icon}
        <span>{item.label}</span>
        {item.badge && <NavBadge>{item.badge}</NavBadge>}
      </div>
    );
  }

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all ${
          isActive
            ? "bg-cyan-400/8 border border-cyan-400/20 text-cyan-200"
            : "text-ink-dim border border-transparent hover:bg-white/[0.04] hover:text-ink-muted"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {item.icon}
          <span>{item.label}</span>
          {item.badge && <NavBadge>{item.badge}</NavBadge>}
          {isActive && (
            <span
              className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400"
              style={{ boxShadow: "0 0 8px #22D3EE" }}
              aria-hidden
            />
          )}
        </>
      )}
    </NavLink>
  );
}

function NavBadge({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="
        ml-auto px-2 py-0.5 rounded-full
        text-[9.5px] uppercase tracking-wider font-medium
        bg-violet-400/10 text-violet-200 border border-violet-400/25
      "
    >
      {children}
    </span>
  );
}
