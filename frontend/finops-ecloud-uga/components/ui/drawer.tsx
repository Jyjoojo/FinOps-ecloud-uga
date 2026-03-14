import React from "react";
// placeholder — vaul not installed
export function Drawer({ children }: { children?: React.ReactNode }) { return <div>{children}</div>; }
export function DrawerTrigger({ children }: { children?: React.ReactNode }) { return <>{children}</>; }
export function DrawerContent({ children }: { children?: React.ReactNode }) { return <div>{children}</div>; }
export function DrawerHeader({ children }: { children?: React.ReactNode }) { return <div>{children}</div>; }
export function DrawerFooter({ children }: { children?: React.ReactNode }) { return <div>{children}</div>; }
export function DrawerTitle({ children }: { children?: React.ReactNode }) { return <div>{children}</div>; }
export function DrawerDescription({ children }: { children?: React.ReactNode }) { return <div>{children}</div>; }
export function DrawerClose({ children }: { children?: React.ReactNode }) { return <>{children}</>; }
export function DrawerOverlay() { return null; }
export function DrawerPortal({ children }: { children?: React.ReactNode }) { return <>{children}</>; }
