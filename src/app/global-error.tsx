"use client";

import { useEffect } from "react";

import errors from "@messages/fa/errors.json"; // static import: this file renders outside the provider tree
import common from "@messages/fa/common.json";
import { reportClientError } from "@/lib/logger/client-reporter";
import "@styles/globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientError(error, error.digest);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body>
        <main className="mx-auto max-w-xl px-4 py-24">
          <h1 className="text-3xl font-black">{errors.page.errorTitle}</h1>
          <p className="mt-3 text-lg text-slate">{errors.page.errorBody}</p>
          <button
            type="button"
            onClick={reset}
            className="mt-8 h-12 cursor-pointer rounded-md border-[1.5px] border-gold bg-gold px-6 font-bold text-ink"
          >
            {common.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
