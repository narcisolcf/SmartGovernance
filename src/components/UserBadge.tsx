import type { User } from "@/lib/types";

// ─────────────────────────────────────────────────────
// SmartGovernance · UserBadge
// ─────────────────────────────────────────────────────
// Mostra o usuário logado no canto direito do header.
// Quando showSessionStatus=true exibe o indicador de
// "Sessão ativa" antes do avatar (uso na tela Welcome).
// No Dashboard, o TopBar já renderiza esse indicador
// separadamente, então passamos showSessionStatus=false.
//
// Em mobile, esconde nome e cargo, mantendo só o avatar.
// ─────────────────────────────────────────────────────

interface UserBadgeProps {
  user: User;
  /** Exibe "Sessão ativa" antes do avatar. Default true. */
  showSessionStatus?: boolean;
}

export function UserBadge({ user, showSessionStatus = true }: UserBadgeProps) {
  return (
    <div className="flex items-center gap-3 sm:gap-4 text-sm text-ink-muted">
      {showSessionStatus && (
        <>
          <span className="hidden sm:flex items-center gap-1.5 text-ink-dim">
            <span
              className="h-1.5 w-1.5 rounded-full bg-operate"
              style={{ boxShadow: "0 0 8px #22C55E" }}
            />
            Sessão ativa
          </span>
          <span className="hidden sm:block h-[18px] w-px bg-ink-line" />
        </>
      )}

      <div className="flex items-center gap-2.5">
        <div
          className="grid h-9 w-9 place-items-center rounded-full font-bold text-midnight text-[13px]"
          style={{
            background: "linear-gradient(135deg, #FBBF24, #F97316)",
          }}
          aria-label={`Avatar de ${user.fullName}`}
        >
          {user.initials}
        </div>
        <div className="hidden sm:block leading-tight">
          <div className="text-sm font-medium text-ink">{user.fullName}</div>
          <div className="text-[11px] text-ink-fade">
            {user.organization} · {user.department}
          </div>
        </div>
      </div>
    </div>
  );
}
