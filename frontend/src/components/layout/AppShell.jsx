import { useEffect, useMemo, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { applyTheme, getInitialTheme } from "../../stores/theme";
import { clearAuth, getStoredUser } from "../../stores/auth";

export function AppShell({ onOpenNewBug }) {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState(() => getInitialTheme());
  const navigate = useNavigate();

  const user = useMemo(() => getStoredUser(), []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable))
        return;
      if (e.key === "n" || e.key === "N") onOpenNewBug?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenNewBug]);

  function logout() {
    clearAuth();
    navigate("/login");
  }

  return (
    <div className="h-full p-5">
      <div
        className="mx-auto grid h-full gap-4"
        style={{
          gridTemplateColumns: collapsed ? "88px 1fr" : "280px 1fr",
        }}
      >
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

        <div className="h-full rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] backdrop-blur-xl shadow-[0_20px_80px_-60px_rgba(0,0,0,0.75)] overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[var(--border-a)] bg-white/[0.02]">
            <Topbar
              user={user}
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              onLogout={logout}
              onNewBug={onOpenNewBug}
            />
          </div>
          <div className="h-[calc(100%-72px)] overflow-auto">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

