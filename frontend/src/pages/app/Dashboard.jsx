import { motion } from "framer-motion";
import { Card } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function Stat({ label, value, tone }) {
  return (
    <Card className="p-4">
      <div className="text-xs text-[rgb(var(--muted))]">{label}</div>
      <div className="mt-2 flex items-end justify-between">
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <div className={`h-2 w-2 rounded-full ${tone}`} />
      </div>
    </Card>
  );
}

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [bugs, setBugs] = useState([]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api("/api/bugs")
      .then((d) => {
        if (!alive) return;
        setBugs(d.bugs || []);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = bugs.length;
    const open = bugs.filter((b) => b.status === "open").length;
    const inProgress = bugs.filter((b) => b.status === "in_progress").length;
    const resolved = bugs.filter((b) => b.status === "resolved").length;
    return { total, open, inProgress, resolved };
  }, [bugs]);

  const chartData = useMemo(() => {
    // tiny “activity” proxy from updatedAt dates
    const map = new Map();
    for (const b of bugs) {
      const d = new Date(b.updatedAt || b.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      map.set(key, (map.get(key) || 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-14)
      .map(([day, count]) => ({ day: day.slice(5), count }));
  }, [bugs]);

  return (
    <div className="p-5 space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="text-xl font-semibold tracking-tight">Dashboard</div>
        <div className="mt-1 text-sm text-[rgb(var(--muted))]">A crisp snapshot of your issue flow.</div>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {loading ? (
          <>
            <Skeleton className="h-[92px]" />
            <Skeleton className="h-[92px]" />
            <Skeleton className="h-[92px]" />
            <Skeleton className="h-[92px]" />
          </>
        ) : (
          <>
            <Stat label="Total bugs" value={stats.total} tone="bg-[rgb(var(--brand))]" />
            <Stat label="Open" value={stats.open} tone="bg-[rgb(var(--warning))]" />
            <Stat label="In progress" value={stats.inProgress} tone="bg-[rgb(var(--brand-2))]" />
            <Stat label="Resolved" value={stats.resolved} tone="bg-[rgb(var(--success))]" />
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-3">
        <Card className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold tracking-tight">Activity</div>
              <div className="text-xs text-[rgb(var(--muted))]">Last 14 days</div>
            </div>
          </div>
          <div className="mt-4 h-56">
            {loading ? (
              <Skeleton className="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ left: 6, right: 6, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="brandFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(124,92,255,0.50)" />
                      <stop offset="100%" stopColor="rgba(124,92,255,0.05)" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "rgba(152,162,179,0.9)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(152,162,179,0.9)", fontSize: 12 }} axisLine={false} tickLine={false} width={28} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(15,18,26,0.86)",
                      border: "1px solid rgba(255,255,255,0.10)",
                      borderRadius: 12,
                      color: "white",
                      backdropFilter: "blur(12px)",
                    }}
                  />
                  <Area type="monotone" dataKey="count" stroke="rgba(124,92,255,0.9)" fill="url(#brandFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-sm font-semibold tracking-tight">Recent activity</div>
          <div className="mt-1 text-xs text-[rgb(var(--muted))]">Latest updates</div>

          <div className="mt-4 space-y-3">
            {loading ? (
              <>
                <Skeleton className="h-14" />
                <Skeleton className="h-14" />
                <Skeleton className="h-14" />
              </>
            ) : (
              bugs
                .slice()
                .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
                .slice(0, 6)
                .map((b) => (
                  <div key={b._id} className="rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] p-3">
                    <div className="text-sm font-medium truncate">{b.title}</div>
                    <div className="mt-1 text-xs text-[rgb(var(--muted))]">
                      {b.status.replace("_", " ")} • {new Date(b.updatedAt).toLocaleString()}
                    </div>
                  </div>
                ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

