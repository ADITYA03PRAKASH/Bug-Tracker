import { useEffect, useState } from "react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { applyTheme, getInitialTheme } from "../../stores/theme";

export function Settings() {
  const [theme, setTheme] = useState(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <div className="p-5 space-y-4">
      <div>
        <div className="text-xl font-semibold tracking-tight">Settings</div>
        <div className="mt-1 text-sm text-[rgb(var(--muted))]">Appearance and preferences.</div>
      </div>

      <Card className="p-4">
        <div className="text-sm font-semibold tracking-tight">Theme</div>
        <div className="mt-2 text-sm text-[rgb(var(--muted))]">Dark by default, light mode when you want it.</div>
        <div className="mt-4 flex items-center gap-2">
          <Button variant={theme === "dark" ? "primary" : "subtle"} onClick={() => setTheme("dark")}>
            Dark
          </Button>
          <Button variant={theme === "light" ? "primary" : "subtle"} onClick={() => setTheme("light")}>
            Light
          </Button>
        </div>
      </Card>
    </div>
  );
}

