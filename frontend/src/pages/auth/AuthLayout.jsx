import { motion } from "framer-motion";
import { Bug } from "lucide-react";

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative overflow-hidden">
        <div className="absolute inset-0 bg-[rgb(var(--panel))]" />
        <div className="absolute inset-0 opacity-70 bg-[radial-gradient(800px_500px_at_20%_10%,rgba(124,92,255,0.25),transparent_60%),radial-gradient(700px_450px_at_80%_30%,rgba(34,211,238,0.18),transparent_55%)]" />
        <div className="relative z-10 p-10 flex flex-col justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-[rgb(var(--brand))] shadow-[0_16px_45px_-20px_rgba(124,92,255,0.9)] grid place-items-center">
              <Bug className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">Bugtracker</div>
              <div className="text-xs text-[rgb(var(--muted))]">Issue management, refined</div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md"
          >
            <div className="text-4xl font-semibold tracking-tight leading-tight">
              Ship faster.
              <br />
              Triage smarter.
            </div>
            <div className="mt-3 text-sm text-[rgb(var(--muted))]">
              A premium bug tracker with a focused workflow: board, detail, comments, and searchable history.
            </div>
          </motion.div>

          <div className="text-xs text-[rgb(var(--muted))]">© {new Date().getFullYear()} Bugtracker</div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <div className="text-2xl font-semibold tracking-tight">{title}</div>
            <div className="mt-1 text-sm text-[rgb(var(--muted))]">{subtitle}</div>
          </div>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

