import React from "react";
import { render } from "@testing-library/react";
import { CostChart } from "@/components/cost-chart";

// Mock recharts to avoid dimension warnings in tests
jest.mock("recharts", () => {
  const originalModule = jest.requireActual("recharts");
  return {
    ...originalModule,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div className="responsive-container">{children}</div>
    ),
  };
});

describe("CostChart", () => {
  const mockData = [
    { name: "Compute", compute: 1200, storage: 300, network: 150 },
    { name: "Storage", compute: 1400, storage: 400, network: 100 },
    { name: "Network", compute: 1350, storage: 350, network: 200 },
  ];

  it("renders without crashing", () => {
    const { container } = render(<CostChart data={mockData} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders chart container", () => {
    const { container } = render(<CostChart data={mockData} />);
    const chartDiv = container.querySelector("[class*='h-']");
    expect(chartDiv).toBeInTheDocument();
  });

  it("handles empty data", () => {
    const { container } = render(<CostChart data={[]} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders with full width", () => {
    const { container } = render(<CostChart data={mockData} />);
    const chartDiv = container.querySelector("[class*='w-full']");
    expect(chartDiv).toBeInTheDocument();
  });
});
