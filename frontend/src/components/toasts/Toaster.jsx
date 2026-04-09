import toast, { Toaster as HotToaster } from "react-hot-toast";

export function Toaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        style: {
          background: "rgba(255,255,255,0.06)",
          color: "rgb(var(--text))",
          border: "1px solid rgba(255,255,255,var(--border-a))",
          backdropFilter: "blur(16px)",
          borderRadius: "14px",
        },
      }}
    />
  );
}

export const notify = {
  success: (msg) => toast.success(msg),
  error: (msg) => toast.error(msg),
};

