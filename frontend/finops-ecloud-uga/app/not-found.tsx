import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
      <h1 className="text-6xl font-display font-bold" style={{ color: "hsl(var(--primary))" }}>
        404
      </h1>
      <p className="text-xl font-display" style={{ color: "hsl(var(--foreground))" }}>
        Page not found
      </p>
      <p className="text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
        The resource you are looking for does not exist.
      </p>
      <Button asChild className="mt-4">
        <Link href="/">Return to Dashboard</Link>
      </Button>
    </div>
  );
}
