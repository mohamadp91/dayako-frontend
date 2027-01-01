"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";

import { logoutAction } from "../actions";

export function LogoutButton({ label }: { label: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="secondary"
      disabled={pending}
      onClick={() => startTransition(async () => void (await logoutAction({})))}
    >
      {label}
    </Button>
  );
}
