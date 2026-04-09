import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../../lib/api";
import { storeAuth } from "../../stores/auth";
import { notify } from "../../components/toasts/Toaster";
import { AuthLayout } from "./AuthLayout";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api("/api/auth/login", { method: "POST", body: { email, password } });
      storeAuth(data);
      notify.success("Welcome back");
      navigate("/app");
    } catch (err) {
      notify.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Sign in" subtitle="Welcome back — let’s get you into your workspace.">
      <Card className="p-5">
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <div className="text-xs font-medium text-[rgb(var(--muted))]">Email</div>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              className="mt-1 w-full rounded-xl bg-white/[0.03] border border-white/[var(--border-a)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[rgb(var(--brand))]"
              placeholder="you@company.com"
            />
          </label>
          <label className="block">
            <div className="text-xs font-medium text-[rgb(var(--muted))]">Password</div>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              className="mt-1 w-full rounded-xl bg-white/[0.03] border border-white/[var(--border-a)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[rgb(var(--brand))]"
              placeholder="••••••••"
            />
          </label>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>

          <motion.div layout className="text-sm text-[rgb(var(--muted))] text-center">
            Don’t have an account?{" "}
            <Link to="/register" className="text-white hover:opacity-90 underline underline-offset-4">
              Create one
            </Link>
          </motion.div>
        </form>
      </Card>
    </AuthLayout>
  );
}

