import type { ReactNode } from "react";

// Focused layout: no masthead or footer while logging in (matches the design).
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="grid min-h-dvh md:grid-cols-2">
      {children}
    </main>
  );
}
