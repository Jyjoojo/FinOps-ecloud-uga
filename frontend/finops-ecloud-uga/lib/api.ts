/**
 * Client API — FinOps eCloud UGA
 * Base URL : NEXT_PUBLIC_API_URL (défaut: http://localhost:8000)
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type StatutVM = "active" | "inactive" | "maintenance";
export type Periode  = "heure" | "jour" | "mois" | "annee";

export interface MachineVirtuelleResponse {
  nom: string; adresse_ip: string; os: string; statut: StatutVM;
  id_machine: number; date_creation: string;
  ssh_username: string | null; ssh_port: number | null; ssh_configured: boolean;
}
export interface MachineVirtuelleDetail extends MachineVirtuelleResponse {
  nombre_utilisateurs: number; nombre_metriques: number;
  derniere_collecte: string | null; paquets: PaquetResponse[];
}
export interface MachineVirtuelleCreate {
  nom: string; adresse_ip: string; os: string; statut?: StatutVM;
  ssh_username?: string | null; ssh_password?: string | null; ssh_port?: number | null;
}
export interface MetriqueResponse {
  valeur: number; id_machine: number; id_type_ressource: number;
  id_user: number | null; id_paquet: number | null; id_metrique: number; timestamp: string;
}
export interface MetriqueDetail extends MetriqueResponse {
  nom_machine: string | null; type_ressource_nom: string | null;
  type_ressource_unite: string | null; nom_utilisateur: string | null; nom_paquet: string | null;
}
export interface TypeRessourceResponse { nom: string; unite: string; id_type: number; }
export interface UtilisateurSystemeResponse { nom_user: string; id_machine: number; id_user: number; }
export interface PaquetResponse { nom_paquet: string; version: string | null; id_paquet: number; }
export interface CoutResponse {
  montant: number; periode: Periode; date_debut: string; date_fin: string;
  id_machine: number; id_regle: number; id_cout: number; date_calcul: string;
}
export interface CoutDetail extends CoutResponse {
  nom_machine: string | null; type_ressource: string | null; cout_unitaire: number | null;
}
export interface CoutEstimationResponse {
  id_machine: number; nom_machine: string; periode: string;
  date_debut: string; date_fin: string;
  details: { type_ressource: string; valeur_moyenne: number; unite: string; cout_unitaire: number; montant: number; }[];
  total: number;
}
export interface CollecteResponse { success: boolean; message: string; details: Record<string, unknown> | null; }

export interface StatistiqueRessource {
  type_ressource: string;
  unite: string;
  moyenne: number;
  minimum: number;
  maximum: number;
  nombre_mesures: number;
}

export interface StatsMachineResponse {
  id_machine: number;
  nom_machine: string;
  statistiques: StatistiqueRessource[];
}

export interface StatsMachine {
  cpu_moyen?: number; ram_moyen?: number; disque_moyen?: number;
  cpu_dernier?: number; ram_dernier?: number; disque_dernier?: number;
  [key: string]: unknown;
}

function parseStatsMachine(res: StatsMachineResponse): StatsMachine {
  const stats: StatsMachine = {};
  if (!Array.isArray(res?.statistiques)) return stats;

  res.statistiques.forEach((item) => {
    const nom = (item.type_ressource ?? "").toUpperCase();
    if (nom.includes("CPU")) {
      stats.cpu_moyen = item.moyenne;
    }
    if (nom.includes("RAM") || nom.includes("MEMOIRE")) {
      stats.ram_moyen = item.moyenne;
    }
    if (nom.includes("DISQUE") || nom.includes("DISK")) {
      stats.disque_moyen = item.moyenne;
    }
  });
  return stats;
}

async function get<T>(path: string, params?: Record<string, string | number | null | undefined>): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  if (params) Object.entries(params).forEach(([k, v]) => { if (v != null) url.searchParams.set(k, String(v)); });
  const res = await fetch(url.toString(), { headers: { "Content-Type": "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
  return res.json();
}
async function post<T>(path: string, body: unknown, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`POST ${path} → ${res.status}`);
  return res.json();
}

export const machinesApi = {
  lister:  (p?: { statut?: StatutVM; skip?: number; limit?: number }) => get<MachineVirtuelleResponse[]>("/api/v1/machines/", p),
  obtenir: (id: number) => get<MachineVirtuelleDetail>(`/api/v1/machines/${id}`),
  creer:   (data: MachineVirtuelleCreate) => post<MachineVirtuelleResponse>("/api/v1/machines/", data),
};
export const metriquesApi = {
  lister:       (p?: { id_machine?: number; id_type_ressource?: number; date_debut?: string; date_fin?: string; skip?: number; limit?: number }) => get<MetriqueResponse[]>("/api/v1/metriques/", p),
  details:      (p?: { id_machine?: number; id_type_ressource?: number; date_debut?: string; date_fin?: string; skip?: number; limit?: number }) => get<MetriqueDetail[]>("/api/v1/metriques/details", p),
  statistiques: async (id: number, p?: { date_debut?: string; date_fin?: string }) => {
    const res = await get<StatsMachineResponse>(`/api/v1/metriques/statistiques/${id}`, p);
    return parseStatsMachine(res);
  },
};
export const typesRessourceApi = { lister: () => get<TypeRessourceResponse[]>("/api/v1/types-ressource/") };
export const utilisateursApi   = { lister: (p?: { id_machine?: number; skip?: number; limit?: number }) => get<UtilisateurSystemeResponse[]>("/api/v1/utilisateurs/", p) };
export const paquetsApi        = { lister: (p?: { skip?: number; limit?: number }) => get<PaquetResponse[]>("/api/v1/paquets/", p) };
export const coutsApi = {
  lister:   (p?: { id_machine?: number; periode?: string; date_debut?: string; date_fin?: string; skip?: number; limit?: number }) => get<CoutResponse[]>("/api/v1/couts/", p),
  details:  (id: number, p?: { periode?: string }) => get<CoutDetail[]>(`/api/v1/couts/details/${id}`, p),
  total:    (id: number, p?: { periode?: string; date_debut?: string; date_fin?: string }) => get<{ total: number; periode: string }>(`/api/v1/couts/total/${id}`, p),
  estimer:  (data: { id_machine: number; periode?: string }) => post<CoutEstimationResponse>("/api/v1/couts/estimer", data),
  calculer: (id: number, periode = "mois") => post<unknown>(`/api/v1/couts/calculer/${id}`, {}, { periode }),
};
export const collecteApi = {
  lancer: (data: { id_machine?: number; password?: string }) => post<CollecteResponse>("/api/v1/collecte/lancer", data),
  statut: () => get<Record<string, unknown>>("/api/v1/collecte/statut"),
};
export const exportsApi = {
  urlMetriques: (p: { format?: "csv"|"json"; id_machine?: number }) => { const u = new URL(`${BASE}/api/v1/exports/metriques`); Object.entries(p).forEach(([k,v]) => { if(v!=null) u.searchParams.set(k,String(v)); }); return u.toString(); },
  urlCouts:     (p: { format?: "csv"|"json"; id_machine?: number; periode?: string }) => { const u = new URL(`${BASE}/api/v1/exports/couts`); Object.entries(p).forEach(([k,v]) => { if(v!=null) u.searchParams.set(k,String(v)); }); return u.toString(); },
  urlMachines:  (fmt: "csv"|"json" = "csv") => `${BASE}/api/v1/exports/machines?format=${fmt}`,
};

import type { Vm, Metric, SystemUser, InstalledPackage } from "@/types";

export function adaptStatut(statut: StatutVM): Vm["status"] {
  return statut === "active" ? "running" : statut === "inactive" ? "stopped" : "error";
}

export function adaptMachine(m: MachineVirtuelleResponse, stats?: StatsMachine, coutMensuel?: number): Vm {
  return {
    id:         m.id_machine,
    name:       m.nom,
    ip:         m.adresse_ip,
    os:         m.os,
    status:     adaptStatut(m.statut),
    cpuCores:   Math.round(stats?.cpu_moyen   ?? stats?.cpu_dernier   ?? 0),
    ramGb:      Math.round(stats?.ram_moyen   ?? stats?.ram_dernier   ?? 0),
    storageGb:  Math.round(stats?.disque_moyen ?? stats?.disque_dernier ?? 0),
    hourlyCost: coutMensuel != null ? (coutMensuel / 730).toFixed(4) : "0",
    createdAt:  m.date_creation,
  };
}

export function adaptUtilisateur(u: UtilisateurSystemeResponse, metriques?: MetriqueDetail[]): SystemUser {
  const userMetriques = metriques?.filter((m) => m.id_user === u.id_user) ?? [];
  const avg = (filterFn: (m: MetriqueDetail) => boolean) => {
    const values = userMetriques.filter(filterFn).map((m) => m.valeur);
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  };

  const cpu = avg((m) => (m.type_ressource_nom ?? "").toUpperCase().includes("CPU"));
  const ram = avg((m) => {
    const nom = (m.type_ressource_nom ?? "").toUpperCase();
    return nom.includes("RAM") || nom.includes("MEMOIRE");
  });

  return {
    id: u.id_user,
    vmId: u.id_machine,
    username: u.nom_user,
    cpuUsage: cpu.toFixed(1),
    ramUsage: ram.toFixed(1),
  };
}

export function adaptPaquet(p: PaquetResponse, vmId = 0): InstalledPackage {
  return { id: p.id_paquet, vmId, name: p.nom_paquet, version: p.version ?? "—", estimatedCost: "0" };
}

export function adaptMetriques(metriques: MetriqueDetail[]): Metric[] {
  const map = new Map<string, Metric>();
  metriques.forEach((m) => {
    const key = `${m.id_machine}_${m.timestamp}`;
    if (!map.has(key)) map.set(key, { id: m.id_metrique, vmId: m.id_machine, timestamp: m.timestamp, cpuUsagePercent: "0", ramUsagePercent: "0", storageUsagePercent: "0" });
    const e = map.get(key)!;
    const nom = (m.type_ressource_nom ?? "").toUpperCase();
    if (nom.includes("CPU"))                             e.cpuUsagePercent     = String(m.valeur);
    if (nom.includes("RAM") || nom.includes("MEMOIRE")) e.ramUsagePercent     = String(m.valeur);
    if (nom.includes("DISQUE") || nom.includes("DISK")) e.storageUsagePercent = String(m.valeur);
  });
  return Array.from(map.values()).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

/** Calcule cpu/ram/storage depuis les métriques détaillées d'une machine */
export function specsFromMetriques(metriques: MetriqueDetail[]): { cpuCores: number; ramGb: number; storageGb: number } {
  const byType: Record<string, number[]> = {};
  metriques.forEach((m) => { const k = (m.type_ressource_nom ?? "?").toUpperCase(); if (!byType[k]) byType[k] = []; byType[k].push(m.valeur); });
  const avg = (arr?: number[]) => arr?.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const cpuK = Object.keys(byType).find((k) => k.includes("CPU"));
  const ramK = Object.keys(byType).find((k) => k.includes("RAM") || k.includes("MEMOIRE"));
  const dskK = Object.keys(byType).find((k) => k.includes("DISQUE") || k.includes("DISK"));
  return { cpuCores: Math.round(avg(byType[cpuK ?? ""])), ramGb: Math.round(avg(byType[ramK ?? ""])), storageGb: Math.round(avg(byType[dskK ?? ""])) };
}
