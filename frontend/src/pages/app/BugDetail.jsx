import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import { api } from "../../lib/api";
import { Card } from "../../components/ui/Card";
import { Avatar } from "../../components/ui/Avatar";
import { Button } from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { notify } from "../../components/toasts/Toaster";

export function BugDetail() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [bug, setBug] = useState(null);
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api(`/api/bugs/${id}`)
      .then((d) => {
        if (!alive) return;
        setBug(d.bug);
        setComments(d.comments || []);
      })
      .catch((e) => notify.error(e.message || "Failed to load bug"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const meta = useMemo(() => {
    if (!bug) return null;
    return {
      status: bug.status?.replace("_", " "),
      priority: bug.priority,
    };
  }, [bug]);

  async function addComment(e) {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      const d = await api(`/api/bugs/${bug._id}/comments`, { method: "POST", body: { body: body.trim() } });
      setComments((prev) => [...prev, d.comment]);
      setBody("");
    } catch (err) {
      notify.error(err.message || "Failed to add comment");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link to="/app/board" className="inline-flex items-center gap-2 text-sm text-[rgb(var(--muted))] hover:text-white transition">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </div>

      {loading ? (
        <div className="grid lg:grid-cols-3 gap-3">
          <Skeleton className="h-[280px] lg:col-span-2" />
          <Skeleton className="h-[280px]" />
          <Skeleton className="h-[360px] lg:col-span-2" />
          <Skeleton className="h-[360px]" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-3">
          <Card className="p-4 lg:col-span-2">
            <div className="text-xs text-[rgb(var(--muted))]">Bug</div>
            <div className="mt-1 text-xl font-semibold tracking-tight">{bug.title}</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <div className="rounded-xl border border-white/[var(--border-a)] bg-white/[0.03] px-2.5 py-1 text-xs">
                Status: <span className="text-white">{meta.status}</span>
              </div>
              <div className="rounded-xl border border-white/[var(--border-a)] bg-white/[0.03] px-2.5 py-1 text-xs">
                Priority: <span className="text-white">{meta.priority}</span>
              </div>
              <div className="rounded-xl border border-white/[var(--border-a)] bg-white/[0.03] px-2.5 py-1 text-xs">
                Updated: <span className="text-white">{new Date(bug.updatedAt).toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-5">
              <div className="text-sm font-semibold tracking-tight">Description</div>
              <div className="mt-2 text-sm text-[rgb(var(--muted))] whitespace-pre-wrap">
                {bug.description?.trim() ? bug.description : "No description yet."}
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="text-sm font-semibold tracking-tight">People</div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs text-[rgb(var(--muted))]">Reporter</div>
                <div className="flex items-center gap-2">
                  <div className="text-xs">{bug.reporter?.name}</div>
                  <Avatar name={bug.reporter?.name} color={bug.reporter?.avatarColor} className="h-7 w-7" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-xs text-[rgb(var(--muted))]">Assignee</div>
                <div className="flex items-center gap-2">
                  <div className="text-xs">{bug.assignee?.name || "Unassigned"}</div>
                  {bug.assignee ? (
                    <Avatar name={bug.assignee?.name} color={bug.assignee?.avatarColor} className="h-7 w-7" />
                  ) : (
                    <div className="h-7 w-7 rounded-full border border-white/[var(--border-a)] bg-white/[0.02]" />
                  )}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold tracking-tight">Comments</div>
                <div className="text-xs text-[rgb(var(--muted))]">{comments.length} total</div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <AnimatePresence initial={false}>
                {comments.map((c) => (
                  <motion.div
                    key={c._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={c.author?.name} color={c.author?.avatarColor} className="h-7 w-7" />
                        <div className="text-xs font-medium">{c.author?.name}</div>
                      </div>
                      <div className="text-[11px] text-[rgb(var(--muted))]">{new Date(c.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="mt-2 text-sm text-[rgb(var(--muted))] whitespace-pre-wrap">{c.body}</div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <form onSubmit={addComment} className="mt-4">
              <div className="rounded-2xl border border-white/[var(--border-a)] bg-white/[0.02] p-3">
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={3}
                  className="w-full resize-none bg-transparent outline-none text-sm"
                  placeholder="Add a comment…"
                />
                <div className="mt-2 flex justify-end">
                  <Button type="submit" disabled={sending || !body.trim()}>
                    <Send className="h-4 w-4" />
                    {sending ? "Sending…" : "Send"}
                  </Button>
                </div>
              </div>
            </form>
          </Card>

          <Card className="p-4">
            <div className="text-sm font-semibold tracking-tight">Activity</div>
            <div className="mt-3 space-y-2 text-sm text-[rgb(var(--muted))]">
              <div className="rounded-2xl border border-white/[var(--border-a)] bg-white/[0.02] p-3">
                Created {new Date(bug.createdAt).toLocaleString()}
              </div>
              <div className="rounded-2xl border border-white/[var(--border-a)] bg-white/[0.02] p-3">
                Last updated {new Date(bug.updatedAt).toLocaleString()}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

