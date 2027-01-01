"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

/** Disabled while the parent <form action> is pending: no double submit. */
export function SubmitButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      {...(className ? { className } : {})}
    >
      {children}
    </Button>
  );
}
