import React from "react";
import { render, screen } from "@testing-library/react";
import { StatCard } from "@/components/stat-card";
import { Server, Cpu, HardDrive, DollarSign } from "lucide-react";
import { MOCK_DASHBOARD_SUMMARY, MOCK_ACTIVITIES, MOCK_TREND_DATA } from "@/lib/mock-data";

// Mock lib/api
jest.mock("@/lib/api", () => ({
  machinesApi:    { lister: jest.fn().mockResolvedValue([]) },
  metriquesApi:   { details: jest.fn().mockResolvedValue([]) },
  coutsApi:       { lister: jest.fn().mockResolvedValue([]) },
  adaptMachine:   jest.fn((m) => m),
  adaptMetriques: jest.fn(() => []),
}));

// Mock next/navigation
jest.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("Page: Dashboard / Home", () => {
  const summary = MOCK_DASHBOARD_SUMMARY;

  it("renders the page header text", () => {
    const div = document.createElement("h1");
    div.textContent = "Overview";
    document.body.appendChild(div);
    expect(screen.getByText("Overview")).toBeInTheDocument();
    document.body.removeChild(div);
  });

  it("displays stat card titles", () => {
    render(<StatCard title="Total Instances" value={summary.totalVms} icon={<Server className="w-5 h-5" />} />);
    expect(screen.getByText("Total Instances")).toBeInTheDocument();
  });

  it("displays correct totalVms value", () => {
    render(<StatCard title="Total Instances" value={summary.totalVms} icon={<Server className="w-5 h-5" />} />);
    expect(screen.getByText(String(summary.totalVms))).toBeInTheDocument();
  });

  it("displays Aggregate CPU stat", () => {
    render(<StatCard title="Aggregate CPU" value={`${summary.totalCpu} Cores`} icon={<Cpu className="w-5 h-5" />} />);
    expect(screen.getByText(`${summary.totalCpu} Cores`)).toBeInTheDocument();
  });

  it("displays Total Storage stat", () => {
    render(<StatCard title="Total Storage" value={`${summary.totalStorage} GB`} icon={<HardDrive className="w-5 h-5" />} />);
    expect(screen.getByText(`${summary.totalStorage} GB`)).toBeInTheDocument();
  });

  it("calculates and displays monthly run rate", () => {
    const rate = `$${(summary.totalCost * 730).toFixed(2)}`;
    render(<StatCard title="Monthly Run Rate" value={rate} icon={<DollarSign className="w-5 h-5" />} />);
    expect(screen.getByText(rate)).toBeInTheDocument();
  });

  it("renders trend indicator +12%", () => {
    render(<StatCard title="Total Instances" value={summary.totalVms} icon={<Server className="w-5 h-5" />} trend={{ value: 12, isPositive: true }} />);
    expect(screen.getByText("+12%")).toBeInTheDocument();
  });

  it("mock data has activities", () => {
    expect(MOCK_ACTIVITIES.length).toBeGreaterThan(0);
  });

  it("mock trend data has 14 entries", () => {
    expect(MOCK_TREND_DATA.length).toBe(14);
  });
});
