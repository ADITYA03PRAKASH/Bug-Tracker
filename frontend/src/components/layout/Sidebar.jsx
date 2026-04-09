import { motion, AnimatePresence } from "framer-motion";
import { Bug, LayoutDashboard, Settings, Search } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "../../lib/cn";

const nav = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/board", label: "Bug Board", icon: Bug },
  { to: "/app/search", label: "Search", icon: Search },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ collapsed, onToggle }) {
  return (
    <div className="relative h-full">
      <div className="h-full rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] backdrop-blur-xl shadow-[0_20px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[rgb(var(--brand))] shadow-[0_14px_35px_-18px_rgba(124,92,255,0.9)]" />
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="leading-tight"
                >
                  <div className="text-sm font-semibold tracking-tight">Bugtracker</div>
                  <div className="text-xs text-[rgb(var(--muted))]">Premium workspace</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            onClick={onToggle}
            className="h-9 w-9 rounded-xl border border-white/[var(--border-a)] bg-white/[0.02] hover:bg-white/[0.05] transition"
            aria-label="Toggle sidebar"
          >
            <motion.div
              animate={{ rotate: collapsed ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="grid place-items-center h-full w-full text-[rgb(var(--muted))]"
            >
              <span className="text-lg">‹</span>
            </motion.div>
          </button>
        </div>

        <div className="px-2 pb-3">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition",
                  "hover:bg-white/[0.05]",
                  isActive ? "bg-white/[0.06] border border-white/[var(--border-a)]" : "border border-transparent"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      "h-4 w-4 transition",
                      isActive ? "text-white" : "text-[rgb(var(--muted))] group-hover:text-white"
                    )}
                  />
                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        className={cn("truncate", isActive ? "text-white" : "text-[rgb(var(--text))]")}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-2xl ring-1 ring-white/[0.08]"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}

