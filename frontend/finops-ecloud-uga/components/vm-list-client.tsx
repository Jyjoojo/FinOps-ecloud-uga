"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Server, Plus, HardDrive, Cpu, MoreHorizontal } from "lucide-react";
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
import type { Vm } from "@/types";

// ─── Form schema ──────────────────────────────────────────────────────────────
const formSchema = z.object({
  name:       z.string().min(1, "Name is required"),
  ip:         z.string().min(1, "IP is required"),
  os:         z.string().min(1, "OS is required"),
  status:     z.enum(["running", "stopped", "error"]),
  cpuCores:   z.coerce.number().min(1, "Minimum 1 core required"),
  ramGb:      z.coerce.number().min(1, "Minimum 1 GB RAM required"),
  storageGb:  z.coerce.number().min(10, "Minimum 10 GB storage required"),
  hourlyCost: z.string().min(1, "Cost is required"),
});
type FormValues = z.infer<typeof formSchema>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function statusDot(status: string) {
  if (status === "running") return "bg-emerald-500";
  if (status === "error")   return "bg-rose-500";
  return "bg-slate-400";
}

// ─── Component ────────────────────────────────────────────────────────────────
export function VmListClient({ initialVms }: { initialVms: Vm[] }) {
  const [vms, setVms] = useState<Vm[]>(initialVms);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "", ip: "", os: "Ubuntu 22.04 LTS", status: "running",
      cpuCores: 2, ramGb: 4, storageGb: 50, hourlyCost: "0.045",
    },
  });

  const onSubmit = (data: FormValues) => {
    const newVm: Vm = {
      ...data,
      id:        vms.length + 1,
      createdAt: new Date().toISOString(),
    };
    setVms((prev) => [newVm, ...prev]);
    toast({ title: "Virtual Machine Created", description: `${data.name} has been provisioned.` });
    setOpen(false);
    form.reset();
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
              <Plus className="w-4 h-4" /> Provision Instance
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="font-display">Provision Virtual Machine</DialogTitle>
              <DialogDescription>Define specifications for the new computing instance.</DialogDescription>
            </DialogHeader>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Instance Name</Label>
                  <Input id="name" placeholder="prod-web-01" {...form.register("name")} />
                  {form.formState.errors.name && (
                    <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ip">IP Address</Label>
                  <Input id="ip" placeholder="10.0.0.1" {...form.register("ip")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Operating System</Label>
                <Select onValueChange={(v) => form.setValue("os", v)} defaultValue={form.getValues("os")}>
                  <SelectTrigger><SelectValue placeholder="Select OS" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ubuntu 22.04 LTS">Ubuntu 22.04 LTS</SelectItem>
                    <SelectItem value="Debian 12">Debian 12</SelectItem>
                    <SelectItem value="Amazon Linux 2023">Amazon Linux 2023</SelectItem>
                    <SelectItem value="Windows Server 2022">Windows Server 2022</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {(["cpuCores", "ramGb", "storageGb"] as const).map((field, i) => (
                  <div key={field} className="space-y-2">
                    <Label htmlFor={field}>{["CPU Cores", "RAM (GB)", "Storage (GB)"][i]}</Label>
                    <Input id={field} type="number" {...form.register(field)} />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="hourlyCost">Hourly Cost ($)</Label>
                <Input id="hourlyCost" step="0.001" type="number" {...form.register("hourlyCost")} />
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" className="hover-elevate">Provision Instance</Button>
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
                <th className="px-6 py-4 hidden md:table-cell">Specs</th>
                <th className="px-6 py-4 hidden lg:table-cell">OS</th>
                <th className="px-6 py-4">Cost/Hr</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "hsl(var(--border))" }}>
              {vms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center"
                      style={{ color: "hsl(var(--muted-foreground))" }}>
                    <Server className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No virtual machines provisioned yet.</p>
                  </td>
                </tr>
              ) : (
                vms.map((vm) => (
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
                        <span className="capitalize">{vm.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell"
                        style={{ color: "hsl(var(--muted-foreground))" }}>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5"/> {vm.cpuCores}c</span>
                        <span className="flex items-center gap-1"><Server className="w-3.5 h-3.5"/> {vm.ramGb}G</span>
                        <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5"/> {vm.storageGb}G</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell"
                        style={{ color: "hsl(var(--muted-foreground))" }}>
                      {vm.os}
                    </td>
                    <td className="px-6 py-4 font-mono text-sm">
                      ${parseFloat(vm.hourlyCost).toFixed(3)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="icon" asChild className="hover-elevate">
                        <Link href={`/vms/${vm.id}`}>
                          <MoreHorizontal className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
