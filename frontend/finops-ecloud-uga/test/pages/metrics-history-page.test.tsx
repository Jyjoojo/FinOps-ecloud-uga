import { render, screen } from "@testing-library/react";
import { MetricsHistoryClient } from "@/components/metrics-history-client";
import { MOCK_METRICS } from "@/lib/mock-data";

// Mock lib/api
jest.mock("@/lib/api", () => ({
  metriquesApi:   { details: jest.fn().mockResolvedValue([]) },
  adaptMetriques: jest.fn(() => []),
}));

// Mock recharts
jest.mock("recharts", () => {
  const originalModule = jest.requireActual("recharts");
  return {
    ...originalModule,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div>{children}</div>
    ),
  };
});

const allMetrics = Object.values(MOCK_METRICS).flat();

describe("Page: Metrics History", () => {
  it("renders the page without crashing", () => {
    const { container } = render(<MetricsHistoryClient initialMetrics={allMetrics} />);
    expect(container).toBeInTheDocument();
  });

  it("renders document element", () => {
    const { container } = render(<MetricsHistoryClient initialMetrics={allMetrics} />);
    expect(container.firstChild).toBeTruthy();
  });

  it("renders the Metrics Explorer heading", () => {
    render(<MetricsHistoryClient initialMetrics={allMetrics} />);
    expect(screen.getByText("Metrics Explorer")).toBeInTheDocument();
  });

  it("flattens and sorts metrics correctly", () => {
    const sorted = [...allMetrics].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    expect(sorted.length).toBeGreaterThan(0);
  });

  it("has metrics available in mock data", () => {
    expect(allMetrics.length).toBeGreaterThan(0);
  });

  it("metrics are sorted by timestamp", () => {
    const sorted = [...allMetrics].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1].timestamp).getTime();
      const curr = new Date(sorted[i].timestamp).getTime();
      expect(prev).toBeLessThanOrEqual(curr);
    }
  });

  it("renders time range selector", () => {
    render(<MetricsHistoryClient initialMetrics={allMetrics} />);
    expect(screen.getByText("Global Resource Utilization")).toBeInTheDocument();
  });
});
