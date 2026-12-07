import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-muted/75 px-4 py-8 sm:py-12">
      <div aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.511_0.096_186.391/0.16),transparent_65%)]" />
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </main>
  );
}
