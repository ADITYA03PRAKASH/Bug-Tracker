import { cn } from "../../lib/cn";

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[var(--border-a)] bg-white/[0.04] backdrop-blur-xl shadow-[0_20px_60px_-40px_rgba(0,0,0,0.7)]",
        className
      )}
      {...props}
    />
  );
}

