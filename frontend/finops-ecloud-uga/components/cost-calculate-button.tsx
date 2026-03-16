"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface Props {
  machineIds: number[];
}

export function CostCalculateButton({ machineIds }: Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleCalculate = async () => {
    setLoading(true);
    toast({ title: "Calcul en cours…", description: `Calcul des coûts pour ${machineIds.length} machine(s).` });

    let success = 0;
    let errors = 0;

    await Promise.all(
      machineIds.map(async (id) => {
        try {
          const res = await fetch(
            `${BASE}/api/v1/couts/calculer/${id}?periode=mois`,
            { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) }
          );
          if (res.ok) success++;
          else errors++;
        } catch {
          errors++;
        }
      })
    );

    setLoading(false);

    toast({
      title: errors === 0 ? "Coûts calculés" : "Calcul partiel",
      description: `${success} machine(s) OK${errors > 0 ? `, ${errors} erreur(s)` : ""}.`,
    });

    // Rafraîchir la page pour afficher les nouveaux coûts
    router.refresh();
  };

  return (
    <Button
      variant="outline"
      className="hover-elevate gap-2 w-fit"
      onClick={handleCalculate}
      disabled={loading}
    >
      <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
      {loading ? "Calcul en cours…" : `Calculer les coûts (${machineIds.length} machine${machineIds.length > 1 ? "s" : ""})`}
    </Button>
  );
}
