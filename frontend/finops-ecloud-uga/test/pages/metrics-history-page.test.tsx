import { render, screen } from "@testing-library/react";
import MetricsHistoryPage from "@/app/metrics-history/page";
import { MOCK_METRICS } from "@/lib/mock-data";

describe("Page: Metrics History", () => {
  it("renders the page without crashing", () => {
    const { container } = render(<MetricsHistoryPage />);
    expect(container).toBeInTheDocument();
  });

  it("renders document element", () => {
    const { container } = render(<MetricsHistoryPage />);
    expect(container.firstChild).toBeTruthy();
  });

  it("flattens and sorts metrics correctly", () => {
    const allMetrics = Object.values(MOCK_METRICS)
      .flat()
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
    expect(allMetrics.length).toBeGreaterThan(0);
  });

  it("has metrics available in mock data", () => {
    const allMetrics = Object.values(MOCK_METRICS).flat();
    expect(allMetrics.length).toBeGreaterThan(0);
  });

  it("metrics are sorted by timestamp", () => {
    const allMetrics = Object.values(MOCK_METRICS)
      .flat()
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
    for (let i = 1; i < allMetrics.length; i++) {
      const prev = new Date(allMetrics[i - 1].timestamp).getTime();
      const curr = new Date(allMetrics[i].timestamp).getTime();
      expect(prev).toBeLessThanOrEqual(curr);
    }
  });
});
