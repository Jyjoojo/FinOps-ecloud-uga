import type { Metadata } from "next";
import "./globals.css";
import { AppLayout } from "@/components/layout";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "eCloud FinOps Console",
  description: "Cloud financial operations management dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark">
      <body>
        <AppLayout>{children}</AppLayout>
        <Toaster />
      </body>
    </html>
  );
}
