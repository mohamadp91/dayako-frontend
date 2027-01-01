import { ROUTES } from "./routes";

/** Top navigation links after the categories dropdown. `labelKey` is a key in messages/fa/nav.json. */
export const NAV_LINKS = [
  { labelKey: "blog", href: ROUTES.blog },
  { labelKey: "about", href: ROUTES.about },
  { labelKey: "requestPart", href: ROUTES.requestPart },
] as const;

export type NavLabelKey = (typeof NAV_LINKS)[number]["labelKey"];

/** Footer columns. `labelKey` is a key in messages/fa/footer.json. */
export const FOOTER_COLUMNS = [
  {
    headingKey: "shopHeading",
    links: [
      { labelKey: "categories", href: ROUTES.categories },
      { labelKey: "requestPart", href: ROUTES.requestPart },
      { labelKey: "trackOrder", href: ROUTES.trackOrder },
    ],
  },
  {
    headingKey: "helpHeading",
    links: [
      { labelKey: "shipping", href: ROUTES.shipping },
      { labelKey: "returns", href: ROUTES.returns },
      { labelKey: "faq", href: ROUTES.faq },
    ],
  },
  {
    headingKey: "companyHeading",
    links: [
      { labelKey: "blog", href: ROUTES.blog },
      { labelKey: "contact", href: ROUTES.contact },
      { labelKey: "about", href: ROUTES.about },
      { labelKey: "roshna", href: ROUTES.roshna },
    ],
  },
] as const;

export const LEGAL_LINKS = [
  { labelKey: "terms", href: ROUTES.terms },
  { labelKey: "privacy", href: ROUTES.privacy },
] as const;
