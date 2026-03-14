"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Server, Plus, HardDrive, Cpu, MoreHorizontal, Loader2 } from "lucide-react";
import { Button }    from "@/components/ui/button";
import { Card }      from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input }  from "@/components/ui/input";
import { Label }  from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { machinesApi, adaptMachine, type StatutVM } from "@/lib/api";
import type { Vm } from "@/types";

// ─── Schema formulaire (adapté aux champs de l'API) ───────────────────────────
const formSchema = z.object({
  nom:          z.string().min(1, "Le nom est requis"),
  adresse_ip:   z.string().min(1, "L'adresse IP est requise"),
  os:           z.string().min(1, "L'OS est requis"),
  statut:       z.enum(["active", "inactive", "maintenance"]),
  ssh_username: z.string().optional(),
  ssh_password: z.string().optional(),
  ssh_port:     z.coerce.number().optional(),
});
type FormValues = z.infer<typeof formSchema>;

function statusDot(status: string) {
  if (status === "running") return "bg-emerald-500";
  if (status === "error")   return "bg-rose-500";
  return "bg-slate-400";
}

function statusLabel(status: string) {
  if (status === "running") return "Active";
  if (status === "stopped") return "Inactive";
  return "Maintenance";
}

// ─── Component ────────────────────────────────────────────────────────────────
export function VmListClient({ initialVms }: { initialVms: Vm[] }) {
  const [vms, setVms]       = useState<Vm[]>(initialVms);
  const [open, setOpen]     = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nom: "", adresse_ip: "", os: "Ubuntu 22.04 LTS",
      statut: "active", ssh_username: "ecloud", ssh_port: 22,
    },
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    try {
      const created = await machinesApi.creer({
        nom:          data.nom,
        adresse_ip:   data.adresse_ip,
        os:           data.os,
        statut:       data.statut as StatutVM,
        ssh_username: data.ssh_username || null,
        ssh_password: data.ssh_password || null,
        ssh_port:     data.ssh_port ?? 22,
      });
      const newVm = adaptMachine(created);
      setVms((prev) => [newVm, ...prev]);
      toast({ title: "Machine créée", description: `${data.nom} a été provisionnée avec succès.` });
      setOpen(false);
      form.reset();
    } catch (err) {
      toast({
        title: "Erreur",
        description: err instanceof Error ? err.message : "Impossible de créer la machine.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold" style={{ color: "hsl(var(--foreground))" }}>
            Virtual Machines
          </h1>
          <p className="mt-1 text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
            Manage and monitor your provisioned infrastructure.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="hover-elevate gap-2 bg-primary text-primary-foreground font-medium rounded-md">
              <Plus className="w-4 h-4" /> Nouvelle machine
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[520px]">
            <DialogHeader>
              <DialogTitle className="font-display">Nouvelle Machine Virtuelle</DialogTitle>
              <DialogDescription>Enregistrez une VM dans le système de suivi FinOps.</DialogDescription>
            </DialogHeader>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom de la machine</Label>
                  <Input id="nom" placeholder="prod-web-01" {...form.register("nom")} />
                  {form.formState.errors.nom && (
                    <p className="text-xs text-destructive">{form.formState.errors.nom.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adresse_ip">Adresse IP</Label>
                  <Input id="adresse_ip" placeholder="10.0.0.1" {...form.register("adresse_ip")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Système d'exploitation</Label>
                <Select onValueChange={(v) => form.setValue("os", v)} defaultValue={form.getValues("os")}>
                  <SelectTrigger><SelectValue placeholder="Sélectionnez un OS" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ubuntu 22.04 LTS">Ubuntu 22.04 LTS</SelectItem>
                    <SelectItem value="Ubuntu 20.04 LTS">Ubuntu 20.04 LTS</SelectItem>
                    <SelectItem value="Debian 12">Debian 12</SelectItem>
                    <SelectItem value="Debian 11">Debian 11</SelectItem>
                    <SelectItem value="CentOS 8">CentOS 8</SelectItem>
                    <SelectItem value="Rocky Linux 9">Rocky Linux 9</SelectItem>
                    <SelectItem value="Windows Server 2022">Windows Server 2022</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Statut</Label>
                <Select onValueChange={(v) => form.setValue("statut", v as StatutVM)} defaultValue={form.getValues("statut")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ssh_username">Utilisateur SSH</Label>
                  <Input id="ssh_username" placeholder="ecloud" {...form.register("ssh_username")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ssh_port">Port SSH</Label>
                  <Input id="ssh_port" type="number" placeholder="22" {...form.register("ssh_port")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ssh_password">Mot de passe SSH</Label>
                <Input id="ssh_password" type="password" placeholder="••••••••" {...form.register("ssh_password")} />
                <p className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
                  Nécessaire pour la collecte automatique de métriques.
                </p>
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" className="hover-elevate" disabled={loading}>
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Création…</> : "Créer la machine"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="glass-card border-none shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead style={{ backgroundColor: "hsl(var(--muted) / 0.3)", color: "hsl(var(--muted-foreground))" }}
                   className="font-medium uppercase tracking-wider text-xs border-b">
              <tr>
                <th className="px-6 py-4">Instance</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 hidden lg:table-cell">OS</th>
                <th className="px-6 py-4 hidden md:table-cell">SSH</th>
                <th className="px-6 py-4 hidden md:table-cell">Créée le</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "hsl(var(--border))" }}>
              {vms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center"
                      style={{ color: "hsl(var(--muted-foreground))" }}>
                    <Server className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>Aucune machine virtuelle enregistrée.</p>
                  </td>
                </tr>
              ) : vms.map((vm) => (
                <tr key={vm.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <Link href={`/vms/${vm.id}`}
                          className="font-medium hover:text-primary transition-colors block"
                          style={{ color: "hsl(var(--foreground))" }}>
                      {vm.name}
                    </Link>
                    <span className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
                      {vm.ip}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${statusDot(vm.status)}`} />
                      <span className="capitalize">{statusLabel(vm.status)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell"
                      style={{ color: "hsl(var(--muted-foreground))" }}>
                    {vm.os}
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell font-mono text-xs"
                      style={{ color: "hsl(var(--muted-foreground))" }}>
                    {vm.ip}:22
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell text-xs"
                      style={{ color: "hsl(var(--muted-foreground))" }}>
                    {new Date(vm.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="icon" asChild className="hover-elevate">
                      <Link href={`/vms/${vm.id}`}>
                        <MoreHorizontal className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
