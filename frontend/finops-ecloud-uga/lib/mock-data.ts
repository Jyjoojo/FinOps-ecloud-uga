import type {
  Vm,
  Metric,
  SystemUser,
  InstalledPackage,
  Activity,
  DashboardSummary,
} from "@/types";

// ─── VMs ──────────────────────────────────────────────────────────────────────
export const MOCK_VMS: Vm[] = [
  {
    id: 1,
    name: "prod-web-01",
    ip: "10.0.1.15",
    os: "Ubuntu 22.04",
    status: "running",
    cpuCores: 8,
    ramGb: 32,
    storageGb: 500,
    hourlyCost: "0.24",
    createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 2,
    name: "dev-db-01",
    ip: "10.0.1.42",
    os: "Debian 12",
    status: "stopped",
    cpuCores: 4,
    ramGb: 16,
    storageGb: 250,
    hourlyCost: "0.12",
    createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 3,
    name: "research-compute-gpu",
    ip: "10.0.2.100",
    os: "Ubuntu 20.04",
    status: "running",
    cpuCores: 32,
    ramGb: 128,
    storageGb: 2000,
    hourlyCost: "1.50",
    createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 4,
    name: "staging-api-01",
    ip: "10.0.1.88",
    os: "Amazon Linux 2023",
    status: "running",
    cpuCores: 4,
    ramGb: 8,
    storageGb: 100,
    hourlyCost: "0.09",
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 5,
    name: "backup-storage-01",
    ip: "10.0.3.10",
    os: "Debian 12",
    status: "error",
    cpuCores: 2,
    ramGb: 4,
    storageGb: 4000,
    hourlyCost: "0.06",
    createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
  },
];

// ─── Metrics (24 hourly points per VM) ───────────────────────────────────────
function generateMetrics(vmId: number, baseCpu: number, baseRam: number): Metric[] {
  return Array.from({ length: 24 }, (_, i) => ({
    id: vmId * 100 + i,
    vmId,
    timestamp: new Date(Date.now() - (23 - i) * 3600 * 1000).toISOString(),
    cpuUsagePercent: (baseCpu + (Math.sin(i / 3) * 15)).toFixed(1),
    ramUsagePercent: (baseRam + (Math.cos(i / 4) * 10)).toFixed(1),
    storageUsagePercent: (40 + i * 0.3).toFixed(1),
  }));
}

export const MOCK_METRICS: Record<number, Metric[]> = {
  1: generateMetrics(1, 45, 60),
  2: generateMetrics(2, 5, 20),
  3: generateMetrics(3, 88, 85),
  4: generateMetrics(4, 30, 45),
  5: generateMetrics(5, 2, 10),
};

// ─── Metrics history (14-day trend for the dashboard chart) ───────────────────
export const MOCK_TREND_DATA = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(Date.now() - (13 - i) * 24 * 3600 * 1000);
  return {
    date: date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
    cpu: Math.round(30 + Math.sin(i / 2) * 20 + Math.random() * 10),
    ram: Math.round(45 + Math.cos(i / 3) * 15 + Math.random() * 8),
  };
});

// ─── System users per VM ──────────────────────────────────────────────────────
export const MOCK_SYSTEM_USERS: Record<number, SystemUser[]> = {
  1: [
    { id: 1, vmId: 1, username: "www-data", cpuUsage: "15.0", ramUsage: "12.0" },
    { id: 2, vmId: 1, username: "root",     cpuUsage: "2.5",  ramUsage: "1.0" },
    { id: 3, vmId: 1, username: "node",     cpuUsage: "27.0", ramUsage: "47.0" },
  ],
  3: [
    { id: 4, vmId: 3, username: "researcher1", cpuUsage: "80.0", ramUsage: "85.0" },
    { id: 5, vmId: 3, username: "mlflow",       cpuUsage: "8.0",  ramUsage: "0.5" },
  ],
  4: [
    { id: 6, vmId: 4, username: "api-svc",  cpuUsage: "22.0", ramUsage: "38.0" },
    { id: 7, vmId: 4, username: "root",     cpuUsage: "1.0",  ramUsage: "0.5" },
  ],
};

// ─── Installed packages per VM ────────────────────────────────────────────────
export const MOCK_PACKAGES: Record<number, InstalledPackage[]> = {
  1: [
    { id: 1,  vmId: 1, name: "nginx",   version: "1.18.0",  estimatedCost: "0.00" },
    { id: 2,  vmId: 1, name: "node",    version: "20.x",    estimatedCost: "0.00" },
    { id: 3,  vmId: 1, name: "pm2",     version: "5.3.0",   estimatedCost: "0.00" },
  ],
  3: [
    { id: 4,  vmId: 3, name: "cuda-drivers",  version: "11.8",   estimatedCost: "0.00" },
    { id: 5,  vmId: 3, name: "tensorflow",    version: "2.12.0", estimatedCost: "0.00" },
    { id: 6,  vmId: 3, name: "pytorch",       version: "2.1.0",  estimatedCost: "0.00" },
    { id: 7,  vmId: 3, name: "jupyter",       version: "4.0.0",  estimatedCost: "0.00" },
  ],
  4: [
    { id: 8,  vmId: 4, name: "docker",  version: "24.0.5",  estimatedCost: "0.00" },
    { id: 9,  vmId: 4, name: "python3", version: "3.11.4",  estimatedCost: "0.00" },
  ],
};

// ─── Activities ───────────────────────────────────────────────────────────────
export const MOCK_ACTIVITIES: Activity[] = [
  { id: 1, vmId: 1,    action: "VM Started",                        timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString() },
  { id: 2, vmId: 2,    action: "VM Stopped",                        timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString() },
  { id: 3, vmId: null, action: "Global billing report generated",   timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString() },
  { id: 4, vmId: 3,    action: "CPU alert triggered (>90%)",        timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString() },
  { id: 5, vmId: 4,    action: "VM Created",                        timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString() },
  { id: 6, vmId: 5,    action: "Disk error detected",               timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString() },
  { id: 7, vmId: null, action: "Monthly cost budget threshold reached", timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() },
];

// ─── Dashboard summary ────────────────────────────────────────────────────────
export const MOCK_DASHBOARD_SUMMARY: DashboardSummary = {
  totalVms:     MOCK_VMS.length,
  totalCpu:     MOCK_VMS.reduce((a, v) => a + v.cpuCores, 0),
  totalRam:     MOCK_VMS.reduce((a, v) => a + v.ramGb, 0),
  totalStorage: MOCK_VMS.reduce((a, v) => a + v.storageGb, 0),
  totalCost:    MOCK_VMS.reduce((a, v) => a + parseFloat(v.hourlyCost), 0),
};

// ─── Cost breakdown (for the cost analysis chart) ─────────────────────────────
export const MOCK_COST_BREAKDOWN = [
  { name: "prod-web-01",         compute: 145.20, storage: 24.50, network: 12.00 },
  { name: "research-compute-gpu",compute: 960.00, storage: 80.00, network: 15.00 },
  { name: "dev-db-01",           compute:  65.00, storage: 30.00, network:  4.50 },
  { name: "staging-api-01",      compute:  45.00, storage: 10.00, network:  2.00 },
  { name: "backup-storage-01",   compute:  20.00, storage: 95.00, network:  1.50 },
];
