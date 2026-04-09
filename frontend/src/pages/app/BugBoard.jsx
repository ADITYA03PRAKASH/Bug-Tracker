import { useEffect, useMemo, useState } from "react";
import { DndContext, DragOverlay, PointerSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { api } from "../../lib/api";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { BugCard } from "./components/BugCard";
import { notify } from "../../components/toasts/Toaster";

const columns = [
  { key: "open", title: "Open" },
  { key: "in_progress", title: "In progress" },
  { key: "resolved", title: "Resolved" },
];

function ColumnDropZone({ id, children }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={isOver ? "rounded-2xl ring-1 ring-white/15" : ""}>
      {children}
    </div>
  );
}

function groupByStatus(bugs) {
  const map = { open: [], in_progress: [], resolved: [] };
  for (const b of bugs) map[b.status]?.push(b);
  for (const k of Object.keys(map)) map[k].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
  return map;
}

export function BugBoard({ onOpenNewBug }) {
  const [loading, setLoading] = useState(true);
  const [bugs, setBugs] = useState([]);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api("/api/bugs")
      .then((d) => alive && setBugs(d.bugs || []))
      .catch((e) => notify.error(e.message || "Failed to load"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const grouped = useMemo(() => groupByStatus(bugs), [bugs]);
  const activeBug = useMemo(() => bugs.find((b) => b._id === activeId) || null, [bugs, activeId]);

  async function persistMove(bugId, nextStatus, nextRank) {
    try {
      await api(`/api/bugs/${bugId}`, { method: "PATCH", body: { status: nextStatus, rank: nextRank } });
    } catch (e) {
      notify.error(e.message || "Failed to update");
    }
  }

  function onDragStart(e) {
    setActiveId(e.active.id);
  }

  async function onDragEnd(e) {
    const { active, over } = e;
    setActiveId(null);
    if (!over) return;
    if (active.id === over.id) return;

    const activeBug = bugs.find((b) => b._id === active.id);
    const overBug = bugs.find((b) => b._id === over.id);
    if (!activeBug) return;

    // Reorder within same column
    if (overBug && overBug.status === activeBug.status) {
      const status = activeBug.status;
      const list = grouped[status];
      const oldIndex = list.findIndex((b) => b._id === activeBug._id);
      const newIndex = list.findIndex((b) => b._id === overBug._id);
      const moved = arrayMove(list, oldIndex, newIndex).map((b, idx) => ({ ...b, rank: idx }));

      setBugs((prev) => {
        const rest = prev.filter((b) => b.status !== status);
        return [...rest, ...moved];
      });

      await persistMove(activeBug._id, status, newIndex);
      return;
    }

    // Move across columns by dropping over a bug in another column
    if (overBug && overBug.status !== activeBug.status) {
      const from = activeBug.status;
      const to = overBug.status;
      const fromList = grouped[from].filter((b) => b._id !== activeBug._id);
      const toList = grouped[to].slice();
      const insertAt = Math.max(0, toList.findIndex((b) => b._id === overBug._id));
      toList.splice(insertAt, 0, { ...activeBug, status: to });

      const reRankedFrom = fromList.map((b, idx) => ({ ...b, rank: idx }));
      const reRankedTo = toList.map((b, idx) => ({ ...b, rank: idx }));

      setBugs((prev) => {
        const rest = prev.filter((b) => b.status !== from && b.status !== to);
        return [...rest, ...reRankedFrom, ...reRankedTo];
      });

      await persistMove(activeBug._id, to, insertAt);
      return;
    }

    // Drop onto a column “bucket” (we use over.id = column key)
    const col = columns.find((c) => c.key === over.id);
    if (col) {
      const nextStatus = col.key;
      const nextRank = grouped[nextStatus].length;
      setBugs((prev) =>
        prev.map((b) => (b._id === activeBug._id ? { ...b, status: nextStatus, rank: nextRank } : b))
      );
      await persistMove(activeBug._id, nextStatus, nextRank);
    }
  }

  return (
    <div className="p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-xl font-semibold tracking-tight">Bug Board</div>
          <div className="mt-1 text-sm text-[rgb(var(--muted))]">Drag issues between columns. Built for speed.</div>
        </div>
        <Button variant="subtle" onClick={onOpenNewBug}>
          <Plus className="h-4 w-4" />
          New
        </Button>
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="grid lg:grid-cols-3 gap-3">
            <Skeleton className="h-[520px]" />
            <Skeleton className="h-[520px]" />
            <Skeleton className="h-[520px]" />
          </div>
        ) : (
          <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
            <div className="grid lg:grid-cols-3 gap-3">
              {columns.map((col) => {
                const list = grouped[col.key] || [];
                return (
                  <motion.div key={col.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="p-3 min-h-[520px]">
                      <div className="flex items-center justify-between px-1">
                        <div className="text-sm font-semibold tracking-tight">{col.title}</div>
                        <div className="text-xs text-[rgb(var(--muted))]">{list.length}</div>
                      </div>

                      <div className="mt-3">
                        <SortableContext items={list.map((b) => b._id)} strategy={verticalListSortingStrategy}>
                          <div className="space-y-2">
                            <ColumnDropZone id={col.key}>
                              <div className="space-y-2">
                                {list.map((bug) => (
                                  <BugCard key={bug._id} bug={bug} />
                                ))}
                                {list.length === 0 && (
                                  <div className="rounded-2xl border border-dashed border-white/[0.14] bg-white/[0.02] p-4 text-sm text-[rgb(var(--muted))]">
                                    Drop issues here.
                                  </div>
                                )}
                              </div>
                            </ColumnDropZone>
                          </div>
                        </SortableContext>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            <DragOverlay dropAnimation={{ duration: 0.22, easing: "easeOut" }}>
              {activeBug ? <BugCard bug={activeBug} overlay /> : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>
    </div>
  );
}

