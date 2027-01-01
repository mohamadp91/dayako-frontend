import "server-only";

import { getRequestConfig } from "next-intl/server";

import { DEFAULT_LOCALE, DEV_NAMESPACES, PUBLIC_NAMESPACES, type Namespace } from "./namespaces";

async function loadNamespace(namespace: Namespace): Promise<[Namespace, unknown]> {
  const mod = (await import(`../../messages/${DEFAULT_LOCALE}/${namespace}.json`)) as {
    default: unknown;
  };
  return [namespace, mod.default];
}

export default getRequestConfig(async () => {
  const namespaces: Namespace[] = [...PUBLIC_NAMESPACES];
  if (process.env.NODE_ENV !== "production") namespaces.push(...DEV_NAMESPACES);
  const entries = await Promise.all(namespaces.map(loadNamespace));
  return { locale: DEFAULT_LOCALE, messages: Object.fromEntries(entries) };
});
