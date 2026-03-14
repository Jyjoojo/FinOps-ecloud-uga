import React from "react";
import { render, screen } from "@testing-library/react";
import { StatCard } from "@/components/stat-card";
import { Server, Cpu, HardDrive, DollarSign } from "lucide-react";
import { MOCK_DASHBOARD_SUMMARY, MOCK_ACTIVITIES, MOCK_TREND_DATA } from "@/lib/mock-data";

describe("Page: Dashboard / Home", () => {
  const summary = MOCK_DASHBOARD_SUMMARY;

  it("renders Total Instances stat card", () => {
    render(<StatCard title="Total Instances" value={summary.totalVms} icon={<Server className="w-5 h-5" />} />);
    expect(screen.getByText("Total Instances")).toBeInTheDocument();
    expect(screen.getByText(String(summary.totalVms))).toBeInTheDocument();
  });

  it("renders Aggregate CPU stat card", () => {
    render(<StatCard title="Aggregate CPU" value={`${summary.totalCpu} Cores`} icon={<Cpu className="w-5 h-5" />} />);
    expect(screen.getByText("Aggregate CPU")).toBeInTheDocument();
    expect(screen.getByText(`${summary.totalCpu} Cores`)).toBeInTheDocument();
  });

  it("renders Total Storage stat card", () => {
    render(<StatCard title="Total Storage" value={`${summary.totalStorage} GB`} icon={<HardDrive className="w-5 h-5" />} />);
    expect(screen.getByText("Total Storage")).toBeInTheDocument();
    expect(screen.getByText(`${summary.totalStorage} GB`)).toBeInTheDocument();
  });

  it("renders Monthly Run Rate stat card", () => {
    const rate = `$${(summary.totalCost * 730).toFixed(2)}`;
    render(<StatCard title="Monthly Run Rate" value={rate} icon={<DollarSign className="w-5 h-5" />} trend={{ value: 4.2, isPositive: false }} />);
    expect(screen.getByText("Monthly Run Rate")).toBeInTheDocument();
    expect(screen.getByText(rate)).toBeInTheDocument();
  });

  it("renders positive trend indicator +12%", () => {
    render(<StatCard title="Total Instances" value={summary.totalVms} icon={<Server className="w-5 h-5" />} trend={{ value: 12, isPositive: true }} />);
    expect(screen.getByText("+12%")).toBeInTheDocument();
  });

  it("renders negative trend indicator -4.2%", () => {
    const rate = `$${(summary.totalCost * 730).toFixed(2)}`;
    render(<StatCard title="Monthly Run Rate" value={rate} icon={<DollarSign className="w-5 h-5" />} trend={{ value: 4.2, isPositive: false }} />);
    expect(screen.getByText("-4.2%")).toBeInTheDocument();
  });

  it("mock data has activities", () => {
    expect(MOCK_ACTIVITIES.length).toBeGreaterThan(0);
  });

  it("mock trend data has 14 entries", () => {
    expect(MOCK_TREND_DATA.length).toBe(14);
  });

  it("mock summary totalVms is positive", () => {
    expect(summary.totalVms).toBeGreaterThan(0);
  });
});
