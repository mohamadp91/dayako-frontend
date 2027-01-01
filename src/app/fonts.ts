import localFont from "next/font/local";

// Self-hosted from public/fonts (SIL OFL licences sit next to the files).
export const vazir = localFont({
  src: "../../public/fonts/vazirmatn-variable.woff2",
  variable: "--font-vazir",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
});

// Technical codes (SKU, order numbers): Latin glyphs only.
export const plex = localFont({
  src: [
    { path: "../../public/fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
