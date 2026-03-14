import React from "react";

// command.tsx — placeholder (cmdk retiré pour compatibilité Next.js 16)
// Réactivez si besoin : npm install cmdk et relancez avec --no-turbo

export function Command({ children }: { children?: React.ReactNode }) {
  return <div>{children}</div>;
}
export function CommandInput() { return null; }
export function CommandList({ children }: { children?: React.ReactNode }) {
  return <div>{children}</div>;
}
export function CommandEmpty({ children }: { children?: React.ReactNode }) {
  return <div>{children}</div>;
}
export function CommandGroup({ children }: { children?: React.ReactNode }) {
  return <div>{children}</div>;
}
export function CommandItem({
  children,
  onSelect,
}: {
  children?: React.ReactNode;
  onSelect?: () => void;
}) {
  return <div onClick={onSelect}>{children}</div>;
}
export function CommandShortcut({ children }: { children?: React.ReactNode }) {
  return <span>{children}</span>;
}
export function CommandSeparator() {
  return <hr />;
}
export function CommandDialog({ children }: { children?: React.ReactNode }) {
  return <div>{children}</div>;
}
