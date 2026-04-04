"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Server, Plus, HardDrive, Cpu, MoreHorizontal, Loader2, AlertCircle } from "lucide-react";
import { Button }   from "@/components/ui/button";
import { Card }     from "@/components/ui/card";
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
import { machinesApi, metriquesApi, coutsApi, adaptMachine, type StatutVM } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Vm } from "@/types";

// ─── Validation ───────────────────────────────────────────────────────────────
const IP_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;

const formSchema = z.object({
  nom: z
    .string()
    .min(1, "Le nom est requis")
    .min(2, "Au moins 2 caractères")
    .max(255, "255 caractères maximum")
    .regex(/^[a-zA-Z0-9._-]+$/, "Lettres, chiffres, tirets, points et underscores uniquement"),

  adresse_ip: z
    .string()
    .min(1, "L'adresse IP est requise")
    .regex(IP_REGEX, "Format invalide (ex: 10.0.1.15)")
    .refine(
      (ip) => ip.split(".").map(Number).every((p) => p >= 0 && p <= 255),
      "Chaque octet doit être entre 0 et 255"
    ),

  os: z.string().min(1, "Le système d'exploitation est requis"),

  statut: z.enum(["active", "inactive", "maintenance"], {
    errorMap: () => ({ message: "Statut invalide" }),
  }),

  ssh_username: z.string().max(50, "50 caractères maximum").optional().or(z.literal("")),
  ssh_password: z.string().max(255, "255 caractères maximum").optional().or(z.literal("")),
  ssh_port: z.coerce
    .number()
    .int("Doit être un entier")
    .min(1, "Port minimum : 1")
    .max(65535, "Port maximum : 65535")
    .optional(),
});
type FormValues = z.infer<typeof formSchema>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function statusDot(s: string) {
  return s === "running" ? "bg-emerald-500" : s === "error" ? "bg-rose-500" : "bg-slate-400";
}
function statusLabel(s: string) {
  return s === "running" ? "Running" : s === "stopped" ? "Stopped" : "Error";
}

function parseApiError(err: unknown): string {
  if (!(err instanceof Error)) return "Une erreur inattendue est survenue.";
  const msg = err.message;
  try {
    const parsed = JSON.parse(msg);
    if (typeof parsed?.detail === "string") return parsed.detail;
    if (Array.isArray(parsed?.detail)) {
      return parsed.detail
        .map((d: { loc?: string[]; msg?: string }) => `${d.loc?.slice(-1)[0] ?? "champ"} : ${d.msg}`)
        .join(" · ");
    }
  } catch { /* pas du JSON */ }
  if (msg.includes("409")) return "Une machine avec cette adresse IP existe déjà.";
  if (msg.includes("422")) return "Données invalides. Vérifiez les champs du formulaire.";
  if (msg.includes("500")) return "Erreur serveur. Réessayez dans quelques instants.";
  if (msg.includes("Failed to fetch") || msg.includes("ECONNREFUSED"))
    return "Impossible de joindre le serveur API. Vérifiez la connexion.";
  return msg;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="flex items-center gap-1 text-xs mt-1" style={{ color: "hsl(var(--destructive))" }}>
      <AlertCircle className="w-3 h-3 shrink-0" />{message}
    </p>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export function VmListClient({ initialVms }: { initialVms: Vm[] }) {
  const [vms, setVms]           = useState<Vm[]>(initialVms);
  const [open, setOpen]         = useState(false);
  const [loading, setLoading]   = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { toast } = useToast();

  // Synchronise l'état local lorsque les données serveur sont rafraîchies (par ex: router.refresh())
  useEffect(() => {
    setVms(initialVms);
  }, [initialVms]);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nom: "", adresse_ip: "", os: "Ubuntu 22.04 LTS",
      statut: "active", ssh_username: "ecloud", ssh_port: 22, ssh_password: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    setApiError(null);
    try {
      const created = await machinesApi.creer({
        nom: data.nom, adresse_ip: data.adresse_ip, os: data.os,
        statut: data.statut as StatutVM,
        ssh_username: data.ssh_username || null,
        ssh_password: data.ssh_password || null,
        ssh_port: data.ssh_port ?? 22,
      });
      const [stats, coutTotal] = await Promise.all([
        metriquesApi.statistiques(created.id_machine).catch(() => null),
        coutsApi.total(created.id_machine, { periode: "mois" }).catch(() => null),
      ]);
      setVms((prev) => [adaptMachine(created, stats ?? undefined, coutTotal?.total), ...prev]);
      toast({ title: "Machine créée", description: `${data.nom} (${data.adresse_ip}) ajoutée avec succès.` });
      setOpen(false);
      reset();
    } catch (err) {
      const message = parseApiError(err);
      setApiError(message);
      toast({ title: "Échec de la création", description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (v: boolean) => {
    setOpen(v);
    if (!v) { reset(); setApiError(null); }
  };

  return (
    <>
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold" style={{ color: "hsl(var(--foreground))" }}>
            Virtual Machines
          </h1>
          <p className="mt-1 text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
            Manage and monitor your provisioned infrastructure.
          </p>
        </div>

        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button className="hover-elevate gap-2">
              <Plus className="w-4 h-4" /> Provision Instance
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-[540px]">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">Nouvelle Machine Virtuelle</DialogTitle>
              <DialogDescription>
                Enregistrez une VM pour activer la collecte de métriques et le suivi des coûts.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">

              {/* Erreur API globale */}
              {apiError && (
                <div className="flex items-start gap-3 rounded-lg px-4 py-3 text-sm"
                     style={{
                       backgroundColor: "hsl(var(--destructive) / 0.08)",
                       border: "1px solid hsl(var(--destructive) / 0.3)",
                       color: "hsl(var(--destructive))",
                     }}>
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              {/* Section : Informations générales */}
              <p className="text-xs font-semibold uppercase tracking-wider"
                 style={{ color: "hsl(var(--muted-foreground))" }}>
                Informations générales
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="nom">
                    Nom <span style={{ color: "hsl(var(--destructive))" }}>*</span>
                  </Label>
                  <Input
                    id="nom"
                    placeholder="prod-web-01"
                    autoComplete="off"
                    {...register("nom")}
                    className={cn(errors.nom && "border-destructive focus-visible:ring-destructive")}
                  />
                  <FieldError message={errors.nom?.message} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="adresse_ip">
                    Adresse IP <span style={{ color: "hsl(var(--destructive))" }}>*</span>
                  </Label>
                  <Input
                    id="adresse_ip"
                    placeholder="10.0.1.15"
                    autoComplete="off"
                    {...register("adresse_ip")}
                    className={cn(errors.adresse_ip && "border-destructive focus-visible:ring-destructive")}
                  />
                  <FieldError message={errors.adresse_ip?.message} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>
                  Système d&apos;exploitation <span style={{ color: "hsl(var(--destructive))" }}>*</span>
                </Label>
                <Select onValueChange={(v) => setValue("os", v)} defaultValue="Ubuntu 22.04 LTS">
                  <SelectTrigger className={cn(errors.os && "border-destructive")}>
                    <SelectValue placeholder="Sélectionnez un OS" />
                  </SelectTrigger>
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
                <FieldError message={errors.os?.message} />
              </div>

              <div className="space-y-1.5">
                <Label>Statut initial</Label>
                <Select onValueChange={(v) => setValue("statut", v as StatutVM)} defaultValue="active">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />Active
                      </span>
                    </SelectItem>
                    <SelectItem value="inactive">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />Inactive
                      </span>
                    </SelectItem>
                    <SelectItem value="maintenance">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />Maintenance
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Section : Configuration SSH */}
              <p className="text-xs font-semibold uppercase tracking-wider pt-1"
                 style={{ color: "hsl(var(--muted-foreground))" }}>
                Configuration SSH
                <span className="ml-2 normal-case font-normal opacity-70">
                  — requis pour la collecte de métriques
                </span>
              </p>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label htmlFor="ssh_username">Utilisateur SSH</Label>
                  <Input
                    id="ssh_username"
                    placeholder="ecloud"
                    {...register("ssh_username")}
                    className={cn(errors.ssh_username && "border-destructive")}
                  />
                  <FieldError message={errors.ssh_username?.message} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ssh_port">Port</Label>
                  <Input
                    id="ssh_port"
                    type="number"
                    placeholder="22"
                    {...register("ssh_port")}
                    className={cn(errors.ssh_port && "border-destructive")}
                  />
                  <FieldError message={errors.ssh_port?.message} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ssh_password">Mot de passe SSH</Label>
                <Input
                  id="ssh_password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  {...register("ssh_password")}
                  className={cn(errors.ssh_password && "border-destructive")}
                />
                <FieldError message={errors.ssh_password?.message} />
                <p className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
                  Chiffré côté serveur, utilisé uniquement pour la collecte automatique.
                </p>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2 border-t" style={{ borderColor: "hsl(var(--border))" }}>
                <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)} disabled={loading}>
                  Annuler
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Création en cours…</>
                    : <><Plus className="w-4 h-4 mr-2" />Créer la machine</>}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <Card className="glass-card border-none shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead style={{ backgroundColor: "hsl(var(--muted) / 0.3)", color: "hsl(var(--muted-foreground))" }}
                   className="font-medium uppercase tracking-wider text-xs border-b">
              <tr>
                <th className="px-6 py-4">Instance</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 hidden md:table-cell">Specs</th>
                <th className="px-6 py-4 hidden lg:table-cell">OS</th>
                <th className="px-6 py-4">Cost/Hr</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "hsl(var(--border))" }}>
              {vms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center" style={{ color: "hsl(var(--muted-foreground))" }}>
                    <Server className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>Aucune machine virtuelle enregistrée.</p>
                  </td>
                </tr>
              ) : vms.map((vm) => (
                <tr key={vm.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/vms/${vm.id}`}
                          className="font-medium hover:text-primary transition-colors block"
                          style={{ color: "hsl(var(--foreground))" }}>
                      {vm.name}
                    </Link>
                    <span className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>{vm.ip}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${statusDot(vm.status)}`} />
                      <span>{statusLabel(vm.status)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell" style={{ color: "hsl(var(--muted-foreground))" }}>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5" />{vm.cpuCores}c</span>
                      <span className="flex items-center gap-1"><Server className="w-3.5 h-3.5" />{vm.ramGb}G</span>
                      <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5" />{vm.storageGb}G</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
                    {vm.os}
                  </td>
                  <td className="px-6 py-4 font-mono text-sm">
                    {parseFloat(vm.hourlyCost) > 0 ? `€${parseFloat(vm.hourlyCost).toFixed(3)}` : "—"}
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
