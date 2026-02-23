"use client";

import { DownloadCloud, FileText, Database } from "lucide-react";
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export function ExportsClient() {
  const { toast } = useToast();

  const handleExport = (type: string) => {
    toast({ title: "Export Started", description: `Preparing your ${type} export…` });
    setTimeout(
      () => toast({ title: "Export Complete", description: `Your ${type} report is ready.` }),
      1500
    );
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
        <Card className="glass-card border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <FileText className="w-5 h-5" style={{ color: "hsl(var(--primary))" }} />
              Monthly Cost Report
            </CardTitle>
            <CardDescription>
              Detailed breakdown of aggregate costs by resource type and individual instance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button variant="outline" className="hover-elevate" onClick={() => handleExport("CSV")}>
                Download CSV
              </Button>
              <Button variant="outline" className="hover-elevate" onClick={() => handleExport("PDF")}>
                Download PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <Database className="w-5 h-5" style={{ color: "hsl(var(--accent))" }} />
              Infrastructure Inventory
            </CardTitle>
            <CardDescription>
              Complete list of all provisioned virtual machines, specs, and status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button variant="outline" className="hover-elevate" onClick={() => handleExport("JSON")}>
                Export JSON
              </Button>
              <Button variant="outline" className="hover-elevate" onClick={() => handleExport("CSV")}>
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
