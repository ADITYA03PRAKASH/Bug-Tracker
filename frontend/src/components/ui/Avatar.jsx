import { cn } from "../../lib/cn";

export function Avatar({ name, color, className }) {
  const initials = (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <div
      className={cn(
        "h-8 w-8 rounded-full grid place-items-center text-xs font-semibold text-white ring-1 ring-white/[var(--border-a)]",
        className
      )}
      style={{ backgroundColor: color || "#7c3aed" }}
      title={name}
    >
      {initials}
    </div>
  );
}

