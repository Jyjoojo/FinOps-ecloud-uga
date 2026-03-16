// Manual mock for lib/api
import type { Vm, SystemUser, InstalledPackage } from "@/types";

export const machinesApi = {
  lister:  jest.fn().mockResolvedValue([]),
  obtenir: jest.fn().mockResolvedValue(null),
  creer:   jest.fn().mockResolvedValue({ id_machine: 99, nom: "test", adresse_ip: "0.0.0.0", os: "Ubuntu", statut: "active", date_creation: new Date().toISOString(), ssh_configured: false, paquets: [] }),
};
export const metriquesApi = {
  lister:       jest.fn().mockResolvedValue([]),
  details:      jest.fn().mockResolvedValue([]),
  statistiques: jest.fn().mockResolvedValue({ cpu_moyen: 0, ram_moyen: 0, disque_moyen: 0 }),
};
export const coutsApi = {
  lister:   jest.fn().mockResolvedValue([]),
  details:  jest.fn().mockResolvedValue([]),
  total:    jest.fn().mockResolvedValue({ total: 0, periode: "mois" }),
  estimer:  jest.fn().mockResolvedValue({ total: 0, details: [] }),
  calculer: jest.fn().mockResolvedValue({}),
};
export const utilisateursApi = { lister: jest.fn().mockResolvedValue([]) };
export const paquetsApi      = { lister: jest.fn().mockResolvedValue([]) };
export const typesRessourceApi = { lister: jest.fn().mockResolvedValue([]) };
export const collecteApi = {
  lancer: jest.fn().mockResolvedValue({ success: true, message: "OK", details: null }),
  statut: jest.fn().mockResolvedValue({}),
};
export const exportsApi = {
  urlMetriques: jest.fn().mockReturnValue("http://localhost:8000/api/v1/exports/metriques"),
  urlCouts:     jest.fn().mockReturnValue("http://localhost:8000/api/v1/exports/couts"),
  urlMachines:  jest.fn().mockReturnValue("http://localhost:8000/api/v1/exports/machines"),
};

export type StatutVM = "active" | "inactive" | "maintenance";
export type StatsMachine = { cpu_moyen?: number; ram_moyen?: number; disque_moyen?: number; cpu_dernier?: number; ram_dernier?: number; disque_dernier?: number; [key: string]: unknown };
export type MetriqueDetail = { id_metrique: number; id_machine: number; id_type_ressource: number; valeur: number; timestamp: string; nom_machine?: string | null; type_ressource_nom?: string | null; type_ressource_unite?: string | null; id_user?: number | null; id_paquet?: number | null; nom_utilisateur?: string | null; nom_paquet?: string | null };

export const adaptStatut   = jest.fn((s: string) => s === "active" ? "running" : s === "inactive" ? "stopped" : "error");
export const adaptMachine  = jest.fn((m: Record<string, unknown>): Vm => ({ id: m.id_machine as number, name: m.nom as string, ip: m.adresse_ip as string, os: m.os as string, status: "running", cpuCores: 0, ramGb: 0, storageGb: 0, hourlyCost: "0", createdAt: m.date_creation as string }));
export const adaptMetriques = jest.fn(() => []);
export const adaptUtilisateur = jest.fn((u: Record<string, unknown>): SystemUser => ({ id: u.id_user as number, vmId: u.id_machine as number, username: u.nom_user as string, cpuUsage: "0", ramUsage: "0" }));
export const adaptPaquet   = jest.fn((p: Record<string, unknown>): InstalledPackage => ({ id: p.id_paquet as number, vmId: 0, name: p.nom_paquet as string, version: (p.version as string) ?? "—", estimatedCost: "0" }));
export const specsFromMetriques = jest.fn(() => ({ cpuCores: 0, ramGb: 0, storageGb: 0 }));
