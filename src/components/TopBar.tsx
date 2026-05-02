import type { User } from "@/lib/types";
import { UserBadge } from "./UserBadge";

// ─────────────────────────────────────────────────────
// SmartGovernance · TopBar (dashboard)
// ─────────────────────────────────────────────────────
// Barra superior do dashboard. Composição:
//   - Search (esquerda, flex)
//   - Botões de notificação (sino, mensagens)
//   - Indicador "Sessão ativa" (oculto em mobile)
//   - UserBadge (avatar + nome)
// ─────────────────────────────────────────────────────

interface TopBarProps {
  user: User;
  notifications: { bell: number; chat: number; gear: number };
}

export function TopBar({ user, notifications }: TopBarProps) {
  return (
    <header className="flex items-center gap-3 sm:gap-4 mb-6">
      {/* Search */}
      <div
        className="
          flex items-center gap-2.5 flex-1 max-w-md
          px-3.5 py-2.5 rounded-[10px]
          bg-midnight-surface/60 border border-white/8
          text-ink-dim text-sm
          hover:border-cyan-400/30 transition-colors
          cursor-text
        "
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <span className="hidden sm:inline">Buscar contratos, obras, marcos…</span>
        <span className="sm:hidden">Buscar…</span>
      </div>

      {/* Ações */}
      <div className="flex gap-2">
        <IconButton
          label={`${notifications.bell} alertas pendentes`}
          badge={notifications.bell}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2a8 8 0 00-8 8c0 5 4 8 4 11h8c0-3 4-6 4-11a8 8 0 00-8-8z" />
          </svg>
        </IconButton>
        <IconButton
          label={`${notifications.chat} mensagens`}
          badge={notifications.chat}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a4 4 0 01-4 4H7l-4 4V5a4 4 0 014-4h10a4 4 0 014 4z" />
          </svg>
        </IconButton>
      </div>

      {/* Sessão ativa */}
      <span className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11.5px] text-emerald-300 bg-emerald-500/8 border border-emerald-500/25">
        <span
          className="h-1.5 w-1.5 rounded-full bg-emerald-400"
          style={{ boxShadow: "0 0 6px #22C55E" }}
          aria-hidden
        />
        Sessão ativa
      </span>

      {/* Avatar */}
      <UserBadge user={user} showSessionStatus={false} />
    </header>
  );
}

// ─────────────────────────────────────────────────────
// Botão de ícone com badge numérica
// ─────────────────────────────────────────────────────
interface IconButtonProps {
  label: string;
  badge?: number;
  children: React.ReactNode;
}

function IconButton({ label, badge, children }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className="
        relative h-9 w-9 sm:h-10 sm:w-10
        grid place-items-center
        rounded-[10px]
        bg-midnight-surface/60 border border-white/8
        text-ink-dim hover:text-cyan-200 hover:border-cyan-400/30
        transition-colors
      "
    >
      {children}
      {badge && badge > 0 && (
        <span
          className="
            absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1.5
            grid place-items-center
            rounded-full bg-red-500 text-white text-[10px] font-semibold
            border-2 border-midnight
          "
        >
          {badge}
        </span>
      )}
    </button>
  );
}
