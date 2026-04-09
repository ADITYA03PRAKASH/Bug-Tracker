import { Bell, Moon, Sun, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "../ui/Button";
import { Avatar } from "../ui/Avatar";

export function Topbar({ user, theme, onToggleTheme, onLogout, onNewBug }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="text-sm font-semibold tracking-tight">Workspace</div>
        <div className="text-xs text-[rgb(var(--muted))]">/</div>
        <div className="text-xs text-[rgb(var(--muted))]">Bug Tracker</div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="subtle" className="hidden sm:inline-flex" onClick={onNewBug}>
          <motion.span initial={false} animate={{ y: 0 }} className="text-xs">
            N
          </motion.span>
          New bug
        </Button>

        <button
          className="h-10 w-10 rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] hover:bg-white/[0.06] transition grid place-items-center"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4 text-[rgb(var(--muted))]" /> : <Moon className="h-4 w-4 text-[rgb(var(--muted))]" />}
        </button>

        <button
          className="h-10 w-10 rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] hover:bg-white/[0.06] transition grid place-items-center"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4 text-[rgb(var(--muted))]" />
        </button>

        <div className="flex items-center gap-2 pl-2 pr-2 py-1.5 rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03]">
          <Avatar name={user?.name} color={user?.avatarColor} />
          <div className="hidden md:block leading-tight">
            <div className="text-xs font-semibold">{user?.name}</div>
            <div className="text-[11px] text-[rgb(var(--muted))]">{user?.email}</div>
          </div>
          <button
            onClick={onLogout}
            className="h-9 w-9 rounded-xl hover:bg-white/[0.06] transition grid place-items-center"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4 text-[rgb(var(--muted))]" />
          </button>
        </div>
      </div>
    </div>
  );
}

