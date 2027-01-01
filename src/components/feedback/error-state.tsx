import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";

/** Composed, typographic state for 404 and errors: a sentence and an action, never a stack trace. */
export function ErrorState({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <Container className="py-24">
      <div className="max-w-xl">
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="mt-3 text-lg text-slate">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3">{children}</div>
      </div>
    </Container>
  );
}
