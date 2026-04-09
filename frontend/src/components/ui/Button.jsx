import { motion } from "framer-motion";
import { cn } from "../../lib/cn";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand))] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:opacity-50 disabled:pointer-events-none";

const variants = {
  primary:
    "bg-[rgb(var(--brand))] text-white shadow-[0_10px_30px_-14px_rgba(124,92,255,0.7)] hover:brightness-110 active:brightness-95",
  ghost:
    "bg-white/0 text-[rgb(var(--text))] hover:bg-white/5 active:bg-white/7 border border-white/[var(--border-a)]",
  subtle:
    "bg-white/5 text-[rgb(var(--text))] hover:bg-white/7 active:bg-white/10 border border-white/[var(--border-a)]",
  danger:
    "bg-[rgb(var(--danger))] text-white hover:brightness-110 active:brightness-95",
};

export function Button({ className, variant = "primary", asChild, ...props }) {
  const Comp = asChild ? motion.span : motion.button;
  return (
    <Comp
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 520, damping: 34 }}
      className={cn(base, variants[variant], className)}
      {...props}
    />
  );
}

