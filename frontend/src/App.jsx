import { Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "./components/toasts/Toaster";
import { RequireAuth } from "./components/auth/RequireAuth";
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";
import { AppShell } from "./components/layout/AppShell";
import { Dashboard } from "./pages/app/Dashboard";
import { BugBoard } from "./pages/app/BugBoard";
import { BugDetail } from "./pages/app/BugDetail";
import { Search } from "./pages/app/Search";
import { Settings } from "./pages/app/Settings";
import { useMemo, useState } from "react";
import { NewBugModal } from "./pages/app/NewBugModal";

export default function App() {
  const token = useMemo(() => localStorage.getItem("bt_token"), []);
  const [newBugOpen, setNewBugOpen] = useState(false);

  return (
    <>
      <Toaster />
      <NewBugModal open={newBugOpen} onClose={() => setNewBugOpen(false)} />

      <Routes>
        <Route path="/" element={<Navigate to={token ? "/app" : "/login"} replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppShell onOpenNewBug={() => setNewBugOpen(true)} />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="board" element={<BugBoard onOpenNewBug={() => setNewBugOpen(true)} />} />
          <Route path="bugs/:id" element={<BugDetail />} />
          <Route path="search" element={<Search />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
