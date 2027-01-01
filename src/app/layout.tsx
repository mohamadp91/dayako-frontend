import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";

import { ClientErrorReporter } from "@/components/feedback/client-error-reporter";
import { getEnv } from "@/config/env";
import { SITE } from "@/config/site";
import { CLIENT_NAMESPACES } from "@/i18n/namespaces";
import { buildMetadata } from "@/lib/seo/metadata";
import "@styles/globals.css";

import { plex, vazir } from "./fonts";

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const base = await buildMetadata({ path: "/" });
  return { ...base, metadataBase: new URL(getEnv().SITE_URL), manifest: "/manifest.webmanifest" };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const all = await getMessages();
  // Only the namespaces Client Components read are sent to the browser.
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, all[ns]]));

  return (
    <html lang={SITE.locale} dir="rtl" className={`${vazir.variable} ${plex.variable}`}>
      <body className="font-sans">
        <NextIntlClientProvider locale={SITE.locale} messages={clientMessages}>
          {children}
          <ClientErrorReporter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
