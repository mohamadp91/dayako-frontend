import type { ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Masthead } from "@/components/layout/masthead";
import { SkipLink } from "@/components/layout/skip-link";
import { SearchBox } from "@/features/search";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <Masthead search={<SearchBox />} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
