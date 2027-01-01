const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

/** Persian and Arabic-Indic digits to ASCII (the backend does the same for OTP codes). */
export function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (char) => {
    const p = PERSIAN.indexOf(char);
    return String(p >= 0 ? p : ARABIC.indexOf(char));
  });
}
