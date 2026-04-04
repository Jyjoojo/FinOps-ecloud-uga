"use client";

import { type ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Server,
  BarChart3,
  ActivitySquare,
  DownloadCloud,
  CloudCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const navItems = [
  { title: "Dashboard",        url: "/",                icon: LayoutDashboard },
  { title: "Virtual Machines", url: "/vms",             icon: Server },
  { title: "Cost Analysis",    url: "/costs",           icon: BarChart3 },
  { title: "Metrics History",  url: "/metrics-history", icon: ActivitySquare },
  { title: "Exports",          url: "/exports",         icon: DownloadCloud },
];

function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen border-r shrink-0 flex flex-col"
           style={{ backgroundColor: "#1a2332", borderColor: "hsl(var(--sidebar-border))" }}>
      {/* Header */}
      <div className="p-6 border-b" style={{ borderColor: "hsl(var(--sidebar-border))" }}>
        <div className="flex items-center gap-3 text-white">
          <div className="p-2 rounded-lg shadow-sm" style={{ backgroundColor: "hsl(var(--accent))" }}>
            <CloudCog className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold tracking-tight leading-none">
              eCloud FinOps
            </h2>
            <p className="text-xs font-medium mt-1" style={{ color: "rgba(255,255,255,0.5)" }}>
              Console
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4">
        <p className="text-xs font-semibold uppercase tracking-wider mb-3 px-3"
           style={{ color: "rgba(255,255,255,0.35)" }}>
          Overview
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.url ||
              (item.url !== "/" && pathname.startsWith(item.url));
            return (
              <li key={item.title}>
                <Link
                  href={item.url}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-200",
                    isActive
                      ? "font-medium"
                      : "hover:bg-white/5"
                  )}
                  style={{
                    backgroundColor: isActive ? "rgba(255,255,255,0.08)" : undefined,
                    color: isActive ? "white" : "rgba(255,255,255,0.65)",
                  }}
                >
                  <item.icon
                    className="w-4 h-4 shrink-0"
                    style={{ color: isActive ? "hsl(var(--accent))" : "rgba(255,255,255,0.35)" }}
                  />
                  <span>{item.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    // Remplacer http(s) par ws(s) pour la connexion websocket
    const wsUrl = apiUrl.replace(/^http/, "ws") + "/ws/notifications";
    
    let ws: WebSocket;
    const connect = () => {
      ws = new WebSocket(wsUrl);
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "COLLECTE_AUTO") {
            console.log("⚡ [WebSocket] Notification reçue du serveur :", data);
            toast({
              title: "⚡ Collecte du Système",
              description: data.message,
            });
            
            // Rafraîchit les Server Components de la page courante pour récupérer 
            // les nouveaux coûts et métriques de la base de données
            router.refresh();
          }
        } catch (e) {}
      };

      ws.onclose = () => setTimeout(connect, 5000); // Reconnexion auto en cas de perte réseau
    };

    connect();
    return () => ws?.close(); // Nettoyer à la destruction
  }, [toast]);

  return (
    <div className="flex min-h-screen w-full" style={{ backgroundColor: "hsl(var(--background))" }}>
      <AppSidebar />
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Subtle top gradient */}
        <div
          className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, hsl(var(--primary) / 0.05), transparent)" }}
        />
        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative" style={{ zIndex: 10 }}>
          <div className="max-w-7xl mx-auto space-y-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
