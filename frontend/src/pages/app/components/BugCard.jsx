import { motion } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, ArrowUpRight, Flame, ShieldAlert } from "lucide-react";
import { cn } from "../../../lib/cn";
import { Avatar } from "../../../components/ui/Avatar";
import { Link } from "react-router-dom";

function priorityMeta(p) {
  if (p === "critical") return { icon: ShieldAlert, label: "Critical", cls: "text-[rgb(var(--danger))] bg-[rgba(244,63,94,0.12)] border-[rgba(244,63,94,0.25)]" };
  if (p === "high") return { icon: Flame, label: "High", cls: "text-[rgb(245,158,11)] bg-[rgba(245,158,11,0.12)] border-[rgba(245,158,11,0.25)]" };
  if (p === "low") return { icon: ArrowUpRight, label: "Low", cls: "text-[rgb(34,197,94)] bg-[rgba(34,197,94,0.10)] border-[rgba(34,197,94,0.22)]" };
  return { icon: AlertTriangle, label: "Medium", cls: "text-[rgb(var(--brand-2))] bg-[rgba(34,211,238,0.10)] border-[rgba(34,211,238,0.22)]" };
}

export function BugCard({ bug, overlay }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: bug._id,
    disabled: overlay,
  });

  const style = overlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const meta = priorityMeta(bug.priority);
  const Icon = meta.icon;

  const inner = (
    <motion.div
      whileHover={!overlay ? { y: -2 } : undefined}
      transition={{ type: "spring", stiffness: 450, damping: 34 }}
      className={cn(
        "rounded-2xl border border-white/[var(--border-a)] bg-white/[0.03] p-3",
        "shadow-[0_18px_60px_-48px_rgba(0,0,0,0.9)]",
        isDragging && "opacity-60",
        overlay && "ring-1 ring-white/10"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-medium tracking-tight truncate">{bug.title}</div>
          <div className="mt-1 text-[11px] text-[rgb(var(--muted))]">#{bug._id.slice(-5)} • {bug.status.replace("_", " ")}</div>
        </div>
        <div className={cn("shrink-0 inline-flex items-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-medium", meta.cls)}>
          <Icon className="h-3.5 w-3.5" />
          {meta.label}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="text-[11px] text-[rgb(var(--muted))]">
          {bug.assignee ? "Assigned" : "Unassigned"}
        </div>
        {bug.assignee ? <Avatar name={bug.assignee.name} color={bug.assignee.avatarColor} className="h-7 w-7" /> : <div className="h-7 w-7 rounded-full border border-white/[var(--border-a)] bg-white/[0.02]" />}
      </div>
    </motion.div>
  );

  if (overlay) return inner;

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="touch-manipulation">
      <Link to={`/app/bugs/${bug._id}`} className="block">
        {inner}
      </Link>
    </div>
  );
}

