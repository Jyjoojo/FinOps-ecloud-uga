// Manual mock for lib/api — utilisé automatiquement par Jest
// quand jest.mock("@/lib/api") est appelé dans les tests

export const machinesApi = {
  lister: jest.fn().mockResolvedValue([]),
  obtenir: jest.fn().mockResolvedValue(null),
  creer: jest.fn().mockResolvedValue({ id_machine: 99, nom: "test", adresse_ip: "0.0.0.0", os: "Ubuntu", statut: "active", date_creation: new Date().toISOString(), ssh_configured: false }),
};

export const metriquesApi = {
  lister: jest.fn().mockResolvedValue([]),
  details: jest.fn().mockResolvedValue([]),
  statistiques: jest.fn().mockResolvedValue({}),
};

export const coutsApi = {
  lister: jest.fn().mockResolvedValue([]),
  details: jest.fn().mockResolvedValue([]),
  estimer: jest.fn().mockResolvedValue({ total: 0, details: [] }),
  calculer: jest.fn().mockResolvedValue({}),
};

export const utilisateursApi = {
  lister: jest.fn().mockResolvedValue([]),
};

export const paquetsApi = {
  lister: jest.fn().mockResolvedValue([]),
};

export const typesRessourceApi = {
  lister: jest.fn().mockResolvedValue([]),
};

export const collecteApi = {
  lancer: jest.fn().mockResolvedValue({ success: true, message: "OK", details: null }),
  statut: jest.fn().mockResolvedValue({}),
};

export const exportsApi = {
  urlMetriques: jest.fn().mockReturnValue("http://localhost:8000/api/v1/exports/metriques"),
  urlCouts:     jest.fn().mockReturnValue("http://localhost:8000/api/v1/exports/couts"),
  urlMachines:  jest.fn().mockReturnValue("http://localhost:8000/api/v1/exports/machines"),
};

export const adaptStatut   = jest.fn((s: string) => s === "active" ? "running" : s === "inactive" ? "stopped" : "error");
export const adaptMachine  = jest.fn((m: Record<string, unknown>) => ({ id: m.id_machine, name: m.nom, ip: m.adresse_ip, os: m.os, status: "running", cpuCores: 0, ramGb: 0, storageGb: 0, hourlyCost: "0", createdAt: m.date_creation }));
export const adaptMetriques = jest.fn(() => []);
export const adaptUtilisateur = jest.fn((u: Record<string, unknown>) => ({ id: u.id_user, vmId: u.id_machine, username: u.nom_user, cpuUsage: "0", ramUsage: "0" }));
export const adaptPaquet   = jest.fn((p: Record<string, unknown>) => ({ id: p.id_paquet, vmId: 0, name: p.nom_paquet, version: p.version ?? "—", estimatedCost: "0" }));
