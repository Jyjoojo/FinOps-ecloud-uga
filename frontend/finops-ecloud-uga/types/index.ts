// ─── Core data types ─────────────────────────────────────────────────────────
// These mirror the DB schema but are plain TS interfaces.
// When you add real API calls, just swap the mock data for fetched data.

export type VmStatus = "running" | "stopped" | "error";

export interface Vm {
  id: number;
  name: string;
  ip: string;
  os: string;
  status: VmStatus;
  cpuCores: number;
  ramGb: number;
  storageGb: number;
  hourlyCost: string;
  createdAt: string;
}

export interface Metric {
  id: number;
  vmId: number;
  timestamp: string;
  cpuUsagePercent: string;
  ramUsagePercent: string;
  storageUsagePercent: string;
}

export interface SystemUser {
  id: number;
  vmId: number;
  username: string;
  cpuUsage: string;
  ramUsage: string;
}

export interface InstalledPackage {
  id: number;
  vmId: number;
  name: string;
  version: string;
  estimatedCost: string;
}

export interface Activity {
  id: number;
  vmId?: number | null;
  action: string;
  timestamp: string;
}

export interface DashboardSummary {
  totalVms: number;
  totalCpu: number;
  totalRam: number;
  totalStorage: number;
  totalCost: number;
}

// ─── Form input types ─────────────────────────────────────────────────────────
export interface InsertVm {
  name: string;
  ip: string;
  os: string;
  status: VmStatus;
  cpuCores: number;
  ramGb: number;
  storageGb: number;
  hourlyCost: string;
}
