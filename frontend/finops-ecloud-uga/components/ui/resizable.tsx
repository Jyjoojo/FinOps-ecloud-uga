import React from "react";
// placeholder — react-resizable-panels not installed
export function ResizablePanelGroup({ children }: { children?: React.ReactNode }) { return <div className="flex">{children}</div>; }
export function ResizablePanel({ children }: { children?: React.ReactNode }) { return <div className="flex-1">{children}</div>; }
export function ResizableHandle() { return null; }
