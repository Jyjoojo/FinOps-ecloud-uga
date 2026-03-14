/**
 * Client API — FinOps eCloud UGA
 * Basé sur openapi.json (FastAPI Python backend)
 *
 * Base URL configurée via NEXT_PUBLIC_API_URL (défaut: http://localhost:8000)
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ─── Types API (correspondant exactement aux schémas OpenAPI) ──────────────────

export type StatutVM = "active" | "inactive" | "maintenance";

export interface MachineVirtuelleResponse {
  nom:            string;
  adresse_ip:     string;
  os:             string;
  statut:         StatutVM;
  id_machine:     number;
  date_creation:  string;
  ssh_username:   string | null;
  ssh_port:       number | null;
  ssh_configured: boolean;
}

export interface MachineVirtuelleDetail extends MachineVirtuelleResponse {
  nombre_utilisateurs: number;
  nombre_metriques:    number;
  derniere_collecte:   string | null;
  paquets:             PaquetResponse[];
}

export interface MachineVirtuelleCreate {
  nom:          string;
  adresse_ip:   string;
  os:           string;
  statut?:      StatutVM;
  ssh_username?: string | null;
  ssh_password?: string | null;
  ssh_port?:    number | null;
}

export interface MetriqueResponse {
  valeur:            number;
  id_machine:        number;
  id_type_ressource: number;
  id_user:           number | null;
  id_paquet:         number | null;
  id_metrique:       number;
  timestamp:         string;
}

export interface MetriqueDetail extends MetriqueResponse {
  nom_machine:          string | null;
  type_ressource_nom:   string | null;
  type_ressource_unite: string | null;
  nom_utilisateur:      string | null;
  nom_paquet:           string | null;
}

export interface TypeRessourceResponse {
  nom:     string;
  unite:   string;
  id_type: number;
}

export interface UtilisateurSystemeResponse {
  nom_user:   string;
  id_machine: number;
  id_user:    number;
}

export interface PaquetResponse {
  nom_paquet: string;
  version:    string | null;
  id_paquet:  number;
}

export interface CoutResponse {
  montant:     number;
  periode:     "heure" | "jour" | "mois" | "annee";
  date_debut:  string;
  date_fin:    string;
  id_machine:  number;
  id_regle:    number;
  id_cout:     number;
  date_calcul: string;
}

export interface CoutDetail extends CoutResponse {
  nom_machine:    string | null;
  type_ressource: string | null;
  cout_unitaire:  number | null;
}

export interface CoutEstimationResponse {
  id_machine:  number;
  nom_machine: string;
  periode:     string;
  date_debut:  string;
  date_fin:    string;
  details:     {
    type_ressource: string;
    valeur_moyenne: number;
    unite:          string;
    cout_unitaire:  number;
    montant:        number;
  }[];
  total: number;
}

export interface CollecteResponse {
  success: boolean;
  message: string;
  details: Record<string, unknown> | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function get<T>(path: string, params?: Record<string, string | number | null | undefined>): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== null && v !== undefined) url.searchParams.set(k, String(v));
    });
  }
  const res = await fetch(url.toString(), {
    headers: { "Content-Type": "application/json" },
    next: { revalidate: 0 }, // pas de cache — données temps réel
  });
  if (!res.ok) throw new Error(`API ${path} → ${res.status} ${res.statusText}`);
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${path} → ${res.status} ${res.statusText}`);
  return res.json();
}

// ─── Machines Virtuelles ───────────────────────────────────────────────────────

export const machinesApi = {
  /** GET /api/v1/machines/ */
  lister: (params?: { statut?: StatutVM; skip?: number; limit?: number }) =>
    get<MachineVirtuelleResponse[]>("/api/v1/machines/", params),

  /** GET /api/v1/machines/{id_machine} */
  obtenir: (id: number) =>
    get<MachineVirtuelleDetail>(`/api/v1/machines/${id}`),

  /** POST /api/v1/machines/ */
  creer: (data: MachineVirtuelleCreate) =>
    post<MachineVirtuelleResponse>("/api/v1/machines/", data),
};

// ─── Métriques ────────────────────────────────────────────────────────────────

export const metriquesApi = {
  /** GET /api/v1/metriques/ */
  lister: (params?: {
    id_machine?:        number;
    id_type_ressource?: number;
    id_user?:           number;
    id_paquet?:         number;
    date_debut?:        string;
    date_fin?:          string;
    skip?:              number;
    limit?:             number;
  }) => get<MetriqueResponse[]>("/api/v1/metriques/", params),

  /** GET /api/v1/metriques/details */
  details: (params?: {
    id_machine?:        number;
    id_type_ressource?: number;
    date_debut?:        string;
    date_fin?:          string;
    skip?:              number;
    limit?:             number;
  }) => get<MetriqueDetail[]>("/api/v1/metriques/details", params),

  /** GET /api/v1/metriques/statistiques/{id_machine} */
  statistiques: (id: number, params?: { date_debut?: string; date_fin?: string }) =>
    get<Record<string, unknown>>(`/api/v1/metriques/statistiques/${id}`, params),
};

// ─── Types de ressource ────────────────────────────────────────────────────────

export const typesRessourceApi = {
  /** GET /api/v1/types-ressource/ */
  lister: () => get<TypeRessourceResponse[]>("/api/v1/types-ressource/"),

  /** GET /api/v1/types-ressource/{id_type} */
  obtenir: (id: number) => get<TypeRessourceResponse>(`/api/v1/types-ressource/${id}`),
};

// ─── Utilisateurs système ──────────────────────────────────────────────────────

export const utilisateursApi = {
  /** GET /api/v1/utilisateurs/ */
  lister: (params?: { id_machine?: number; skip?: number; limit?: number }) =>
    get<UtilisateurSystemeResponse[]>("/api/v1/utilisateurs/", params),
};

// ─── Paquets ──────────────────────────────────────────────────────────────────

export const paquetsApi = {
  /** GET /api/v1/paquets/ */
  lister: (params?: { skip?: number; limit?: number }) =>
    get<PaquetResponse[]>("/api/v1/paquets/", params),
};

// ─── Coûts ────────────────────────────────────────────────────────────────────

export const coutsApi = {
  /** GET /api/v1/couts/ */
  lister: (params?: {
    id_machine?: number;
    periode?:    string;
    date_debut?: string;
    date_fin?:   string;
    skip?:       number;
    limit?:      number;
  }) => get<CoutResponse[]>("/api/v1/couts/", params),

  /** GET /api/v1/couts/details/{id_machine} */
  details: (id: number, params?: { periode?: string }) =>
    get<CoutDetail[]>(`/api/v1/couts/details/${id}`, params),

  /** POST /api/v1/couts/estimer */
  estimer: (data: { id_machine: number; periode?: string; date_debut?: string; date_fin?: string }) =>
    post<CoutEstimationResponse>("/api/v1/couts/estimer", data),

  /** POST /api/v1/couts/calculer/{id_machine} */
  calculer: (id: number, params?: { periode?: string }) =>
    post<unknown>(`/api/v1/couts/calculer/${id}`, params ?? {}),
};

// ─── Exports (téléchargement direct) ──────────────────────────────────────────

export const exportsApi = {
  /**
   * Construit l'URL de téléchargement pour les exports.
   * Le navigateur téléchargera directement le fichier CSV/JSON.
   */
  urlMetriques: (params: { format?: "csv" | "json"; id_machine?: number; date_debut?: string; date_fin?: string }) => {
    const url = new URL(`${BASE}/api/v1/exports/metriques`);
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined) url.searchParams.set(k, String(v)); });
    return url.toString();
  },
  urlCouts: (params: { format?: "csv" | "json"; id_machine?: number; periode?: string }) => {
    const url = new URL(`${BASE}/api/v1/exports/couts`);
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined) url.searchParams.set(k, String(v)); });
    return url.toString();
  },
  urlMachines: (format: "csv" | "json" = "csv") =>
    `${BASE}/api/v1/exports/machines?format=${format}`,
};

// ─── Collecte ─────────────────────────────────────────────────────────────────

export const collecteApi = {
  /** POST /api/v1/collecte/lancer */
  lancer: (data: { id_machine?: number; password?: string }) =>
    post<CollecteResponse>("/api/v1/collecte/lancer", data),

  /** GET /api/v1/collecte/statut */
  statut: () => get<Record<string, unknown>>("/api/v1/collecte/statut"),
};

// ─── Adaptateurs : API → types front ──────────────────────────────────────────
// Les composants utilisent les types de types/index.ts.
// Ces fonctions font le mapping API → types internes.

import type { Vm, SystemUser, InstalledPackage, Metric } from "@/types";

/** StatutVM API → VmStatus front */
export function adaptStatut(statut: StatutVM): Vm["status"] {
  if (statut === "active")      return "running";
  if (statut === "inactive")    return "stopped";
  if (statut === "maintenance") return "error";
  return "stopped";
}

/** MachineVirtuelleResponse → Vm */
export function adaptMachine(m: MachineVirtuelleResponse): Vm {
  return {
    id:         m.id_machine,
    name:       m.nom,
    ip:         m.adresse_ip,
    os:         m.os,
    status:     adaptStatut(m.statut),
    // Ces champs n'existent pas dans l'API — on met des valeurs par défaut
    cpuCores:   0,
    ramGb:      0,
    storageGb:  0,
    hourlyCost: "0",
    createdAt:  m.date_creation,
  };
}

/** UtilisateurSystemeResponse → SystemUser (sans cpuUsage/ramUsage qui n'existent pas dans l'API) */
export function adaptUtilisateur(u: UtilisateurSystemeResponse): SystemUser {
  return {
    id:       u.id_user,
    vmId:     u.id_machine,
    username: u.nom_user,
    cpuUsage: "0",
    ramUsage: "0",
  };
}

/** PaquetResponse → InstalledPackage */
export function adaptPaquet(p: PaquetResponse): InstalledPackage {
  return {
    id:            p.id_paquet,
    vmId:          0,
    name:          p.nom_paquet,
    version:       p.version ?? "—",
    estimatedCost: "0",
  };
}

/**
 * MetriqueDetail[] → Metric[]
 * Les métriques sont par type de ressource (CPU %, RAM %, DISQUE GB).
 * On regroupe par timestamp pour reconstruire une Metric avec cpu+ram.
 */
export function adaptMetriques(metriques: MetriqueDetail[]): Metric[] {
  // Regrouper par timestamp + id_machine
  const map = new Map<string, Partial<Metric> & { id: number; vmId: number; timestamp: string }>();

  metriques.forEach((m) => {
    const key = `${m.id_machine}_${m.timestamp}`;
    if (!map.has(key)) {
      map.set(key, {
        id:                 m.id_metrique,
        vmId:               m.id_machine,
        timestamp:          m.timestamp,
        cpuUsagePercent:    "0",
        ramUsagePercent:    "0",
        storageUsagePercent:"0",
      });
    }
    const entry = map.get(key)!;
    const nom = (m.type_ressource_nom ?? "").toUpperCase();
    if (nom.includes("CPU"))    entry.cpuUsagePercent     = String(m.valeur);
    if (nom.includes("RAM") || nom.includes("MEMOIRE")) entry.ramUsagePercent = String(m.valeur);
    if (nom.includes("DISQUE") || nom.includes("DISK")) entry.storageUsagePercent = String(m.valeur);
  });

  return Array.from(map.values()) as Metric[];
}
