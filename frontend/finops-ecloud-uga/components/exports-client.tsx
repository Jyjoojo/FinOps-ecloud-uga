"use client";

import { DownloadCloud, FileText, Database, RefreshCw } from "lucide-react";
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function downloadUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function ExportsClient() {
  const { toast } = useToast();

  const handleExportMetriques = (format: "csv" | "json") => {
    const url = `${BASE}/api/v1/exports/metriques?format=${format}`;
    toast({ title: "Export démarré", description: `Téléchargement des métriques en ${format.toUpperCase()}…` });
    downloadUrl(url, `metriques.${format}`);
  };

  const handleExportCouts = (format: "csv" | "json") => {
    const url = `${BASE}/api/v1/exports/couts?format=${format}`;
    toast({ title: "Export démarré", description: `Téléchargement des coûts en ${format.toUpperCase()}…` });
    downloadUrl(url, `couts.${format}`);
  };

  const handleExportMachines = (format: "csv" | "json") => {
    const url = `${BASE}/api/v1/exports/machines?format=${format}`;
    toast({ title: "Export démarré", description: `Téléchargement des machines en ${format.toUpperCase()}…` });
    downloadUrl(url, `machines.${format}`);
  };

  const handleCollecte = async () => {
    try {
      toast({ title: "Collecte lancée", description: "Collecte manuelle en cours sur toutes les VMs…" });
      const res = await fetch(`${BASE}/api/v1/collecte/lancer`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({}),
      });
      const data = await res.json();
      toast({
        title: data.success ? "Collecte terminée" : "Erreur collecte",
        description: data.message,
      });
    } catch {
      toast({ title: "Erreur", description: "Impossible de lancer la collecte." });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-semibold" style={{ color: "hsl(var(--foreground))" }}>
          Data Exports
        </h1>
        <p className="mt-1 text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
          Generate and download financial and operational reports.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Métriques */}
        <Card className="glass-card border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <FileText className="w-5 h-5" style={{ color: "hsl(var(--primary))" }} />
              Métriques de consommation
            </CardTitle>
            <CardDescription>
              Toutes les métriques collectées (CPU, RAM, disque) pour toutes les VMs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button variant="outline" className="hover-elevate" onClick={() => handleExportMetriques("csv")}>
                Download CSV
              </Button>
              <Button variant="outline" className="hover-elevate" onClick={() => handleExportMetriques("json")}>
                Download JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Coûts */}
        <Card className="glass-card border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <Database className="w-5 h-5" style={{ color: "hsl(var(--accent))" }} />
              Rapport de coûts
            </CardTitle>
            <CardDescription>
              Coûts calculés par machine et par période (heure, jour, mois, an).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button variant="outline" className="hover-elevate" onClick={() => handleExportCouts("csv")}>
                Download CSV
              </Button>
              <Button variant="outline" className="hover-elevate" onClick={() => handleExportCouts("json")}>
                Download JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Machines */}
        <Card className="glass-card border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <DownloadCloud className="w-5 h-5" style={{ color: "hsl(var(--primary))" }} />
              Inventaire des machines
            </CardTitle>
            <CardDescription>
              Liste complète des machines virtuelles avec leur configuration.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button variant="outline" className="hover-elevate" onClick={() => handleExportMachines("csv")}>
                Export CSV
              </Button>
              <Button variant="outline" className="hover-elevate" onClick={() => handleExportMachines("json")}>
                Export JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Collecte manuelle */}
        <Card className="glass-card border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <RefreshCw className="w-5 h-5" style={{ color: "hsl(var(--accent))" }} />
              Collecte manuelle
            </CardTitle>
            <CardDescription>
              Déclenche une collecte immédiate de métriques sur toutes les VMs via SSH.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="hover-elevate" onClick={handleCollecte}>
              Lancer la collecte
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
