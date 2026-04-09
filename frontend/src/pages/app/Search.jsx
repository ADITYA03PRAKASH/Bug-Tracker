import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search as SearchIcon, X } from "lucide-react";
import { api } from "../../lib/api";
import { Card } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { cn } from "../../lib/cn";
import { Link } from "react-router-dom";

const chips = [
  { key: "status", value: "open", label: "Open" },
  { key: "status", value: "in_progress", label: "In progress" },
  { key: "status", value: "resolved", label: "Resolved" },
  { key: "priority", value: "low", label: "Low" },
  { key: "priority", value: "medium", label: "Medium" },
  { key: "priority", value: "high", label: "High" },
  { key: "priority", value: "critical", label: "Critical" },
];

export function Search() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({ status: "", priority: "" });
  const [loading, setLoading] = useState(true);
  const [bugs, setBugs] = useState([]);

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (query.trim()) p.set("q", query.trim());
    if (filters.status) p.set("status", filters.status);
    if (filters.priority) p.set("priority", filters.priority);
    const s = p.toString();
    return s ? `?${s}` : "";
  }, [query, filters]);

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      api(`/api/bugs${params}`, { signal: ac.signal })
        .then((d) => setBugs(d.bugs || []))
        .finally(() => setLoading(false));
    }, 250);
    return () => {
      clearTimeout(t);
      ac.abort();
    };
  }, [params]);

  function toggleChip(chip) {
    setFilters((f) => ({
      ...f,
      [chip.key]: f[chip.key] === chip.value ? "" : chip.value,
    }));
  }

  return (
    <div className="p-5 space-y-4">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-xl font-semibold tracking-tight">Search</div>
        <div className="mt-1 text-sm text-[rgb(var(--muted))]">Instant results with smooth filtering.</div>
      </motion.div>

      <Card className="p-3">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-2xl border border-white/[var(--border-a)] bg-white/[0.02] grid place-items-center">
            <SearchIcon className="h-4 w-4 text-[rgb(var(--muted))]" />
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 flex-1 bg-transparent outline-none text-sm"
            placeholder="Search title or description…"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="h-10 w-10 rounded-2xl border border-white/[var(--border-a)] bg-white/[0.02] hover:bg-white/[0.05] transition grid place-items-center"
              aria-label="Clear"
            >
              <X className="h-4 w-4 text-[rgb(var(--muted))]" />
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => {
            const active = filters[c.key] === c.value;
            return (
              <button
                key={`${c.key}:${c.value}`}
                onClick={() => toggleChip(c)}
                className={cn(
                  "rounded-xl px-2.5 py-1 text-xs border transition",
                  active
                    ? "bg-white/[0.08] border-white/[0.16] text-white"
                    : "bg-white/[0.02] border-white/[var(--border-a)] text-[rgb(var(--muted))] hover:text-white hover:bg-white/[0.04]"
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {loading ? (
          <>
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </>
        ) : (
          bugs.map((b) => (
            <Link key={b._id} to={`/app/bugs/${b._id}`}>
              <Card className="p-4 hover:bg-white/[0.05] transition">
                <div className="text-sm font-medium truncate">{b.title}</div>
                <div className="mt-1 text-xs text-[rgb(var(--muted))]">
                  {b.status.replace("_", " ")} • {b.priority}
                </div>
                <div className="mt-3 text-sm text-[rgb(var(--muted))] line-clamp-2">
                  {b.description?.trim() ? b.description : "No description."}
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

