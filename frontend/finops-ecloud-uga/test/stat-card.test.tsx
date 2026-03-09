import React from "react";
import { render, screen } from "@testing-library/react";
import { Server } from "lucide-react";
import { StatCard } from "@/components/stat-card";

describe("StatCard", () => {
  const defaultProps = {
    title: "Total VMs",
    value: 42,
    icon: <Server />,
  };

  it("renders with title and value", () => {
    render(<StatCard {...defaultProps} />);
    expect(screen.getByText("Total VMs")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders with positive trend", () => {
    render(
      <StatCard
        {...defaultProps}
        trend={{ value: 15, isPositive: true }}
      />
    );
    expect(screen.getByText("+15%")).toBeInTheDocument();
    expect(screen.getByText("vs last month")).toBeInTheDocument();
  });

  it("renders with negative trend", () => {
    render(
      <StatCard
        {...defaultProps}
        trend={{ value: 8, isPositive: false }}
      />
    );
    expect(screen.getByText("-8%")).toBeInTheDocument();
  });

  it("renders without trend when not provided", () => {
    render(<StatCard {...defaultProps} />);
    expect(screen.queryByText(/vs last month/)).not.toBeInTheDocument();
  });

  it("applies custom className", () => {
    const { container } = render(
      <StatCard {...defaultProps} className="custom-class" />
    );
    const card = container.querySelector(".glass-card.custom-class");
    expect(card).toBeInTheDocument();
  });

  it("renders with string value", () => {
    render(
      <StatCard
        title="CPU Usage"
        value="45%"
        icon={<Server />}
      />
    );
    expect(screen.getByText("45%")).toBeInTheDocument();
  });

  it("renders icon in header", () => {
    const { container } = render(<StatCard {...defaultProps} />);
    const iconContainer = container.querySelector("svg");
    expect(iconContainer).toBeInTheDocument();
  });
});
