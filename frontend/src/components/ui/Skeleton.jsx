import { cn } from "../../lib/cn";

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-white/[0.06] border border-white/[var(--border-a)]",
        "before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent before:animate-[shimmer_1.3s_infinite]",
        className
      )}
    />
  );
}

