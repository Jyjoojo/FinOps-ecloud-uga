import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile recharts et ses dépendances d3 (ESM pur → CommonJS pour le bundler)
  transpilePackages: [
    "recharts",
    "d3",
    "d3-array",
    "d3-color",
    "d3-format",
    "d3-interpolate",
    "d3-path",
    "d3-scale",
    "d3-shape",
    "d3-time",
    "d3-time-format",
    "d3-timer",
    "internmap",
    "robust-predicates",
  ],
};

export default nextConfig;
