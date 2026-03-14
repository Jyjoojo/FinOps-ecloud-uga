import React from "react";
import { render, screen } from "@testing-library/react";
import { ExportsClient } from "@/components/exports-client";

// Mock fetch global (utilisé dans ExportsClient pour la collecte)
global.fetch = jest.fn().mockResolvedValue({
  ok: true,
  json: jest.fn().mockResolvedValue({ success: true, message: "OK" }),
});

describe("Page: Exports", () => {
  it("renders without crashing", () => {
    const { container } = render(<ExportsClient />);
    expect(container).toBeInTheDocument();
  });

  it("renders Data Exports heading", () => {
    render(<ExportsClient />);
    expect(screen.getByText("Data Exports")).toBeInTheDocument();
  });

  it("renders Monthly Cost Report card", () => {
    render(<ExportsClient />);
    expect(screen.getByText("Métriques de consommation")).toBeInTheDocument();
  });

  it("renders export CSV buttons", () => {
    render(<ExportsClient />);
    const csvButtons = screen.getAllByText("Download CSV");
    expect(csvButtons.length).toBeGreaterThan(0);
  });

  it("renders Lancer la collecte button", () => {
    render(<ExportsClient />);
    expect(screen.getByText("Lancer la collecte")).toBeInTheDocument();
  });
});
