import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { X } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { api } from "../../lib/api";
import { notify } from "../../components/toasts/Toaster";

export function NewBugModal({ open, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [status, setStatus] = useState("open");
  const [loading, setLoading] = useState(false);

  async function create() {
    if (!title.trim()) return;
    setLoading(true);
    try {
      const data = await api("/api/bugs", {
        method: "POST",
        body: { title: title.trim(), priority, status },
      });
      notify.success("Bug created");
      setTitle("");
      onCreated?.(data.bug);
      onClose?.();
    } catch (e) {
      notify.error(e.message || "Failed to create bug");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative w-full max-w-lg"
          >
            <Card className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold tracking-tight">New bug</div>
                  <div className="mt-1 text-xs text-[rgb(var(--muted))]">Create a trackable issue. Keep it short and clear.</div>
                </div>
                <button
                  className="h-10 w-10 rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] hover:bg-white/[0.06] transition grid place-items-center"
                  onClick={onClose}
                  aria-label="Close"
                >
                  <X className="h-4 w-4 text-[rgb(var(--muted))]" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <label className="block">
                  <div className="text-xs font-medium text-[rgb(var(--muted))]">Title</div>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-white/[0.03] border border-white/[var(--border-a)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[rgb(var(--brand))]"
                    placeholder="e.g. Board drag preview flickers"
                    autoFocus
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <div className="text-xs font-medium text-[rgb(var(--muted))]">Status</div>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-white/[0.03] border border-white/[var(--border-a)] px-3 py-2.5 text-sm outline-none"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </label>
                  <label className="block">
                    <div className="text-xs font-medium text-[rgb(var(--muted))]">Priority</div>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-white/[0.03] border border-white/[var(--border-a)] px-3 py-2.5 text-sm outline-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </label>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <Button variant="ghost" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button onClick={create} disabled={loading || !title.trim()}>
                    {loading ? "Creating…" : "Create"}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

