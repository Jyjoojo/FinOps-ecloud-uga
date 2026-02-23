"use client";

import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function Toaster() {
  const { toasts } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[360px]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "rounded-lg border px-4 py-3 shadow-lg transition-all",
            toast.variant === "destructive"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-slate-200 bg-white text-slate-900"
          )}
        >
          {toast.title && <p className="text-sm font-semibold">{toast.title}</p>}
          {toast.description && (
            <p className="text-sm opacity-70 mt-0.5">{toast.description}</p>
          )}
        </div>
      ))}
    </div>
  );
}
