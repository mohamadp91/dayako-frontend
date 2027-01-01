// Dev helper: fills a LOCAL Dayako backend (SMS_DRIVER=log) with sample catalog data so pages can be tried.
//   BACKEND_LOG=/path/to/backend.log node scripts/dev-seed.mjs
// Logs in as ADMIN_BOOTSTRAP_MOBILE, reads the OTP from the backend log, then creates categories,
// brands, vehicle models and published products through the admin API.
import { readFileSync } from "node:fs";

const API = `${process.env.API_BASE_URL ?? "http://localhost:3001"}/api/v1`;
const MOBILE = process.env.SEED_MOBILE ?? "09120000000";
const LOG = process.env.BACKEND_LOG;
if (!LOG) throw new Error("Set BACKEND_LOG to the backend log file (it contains the OTP code).");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const json = { "content-type": "application/json" };

async function login() {
  await fetch(`${API}/auth/otp/request`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ mobile: MOBILE }),
  });
  await sleep(1000);
  const code = [...readFileSync(LOG, "utf8").matchAll(/کد ورود شما: (\d{6})/g)].at(-1)?.[1];
  if (!code) throw new Error("OTP code not found in the backend log.");
  const res = await fetch(`${API}/auth/otp/verify`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ mobile: MOBILE, code }),
  });
  if (!res.ok) throw new Error(`verify failed: ${res.status}`);
  const cookie = res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  const csrf = (await (await fetch(`${API}/auth/csrf`, { headers: { cookie } })).json()).data
    .csrfToken;
  return { cookie, csrf };
}

const session = await login();
async function call(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { ...(body ? json : {}), cookie: session.cookie, "x-csrf-token": session.csrf },
    body: body ? JSON.stringify(body) : undefined,
  });
  const out = await res.json();
  if (!res.ok) throw new Error(`${method} ${path}: ${out.code} ${out.message}`);
  return out.data;
}

const categories = {};
for (const [i, [slug, name]] of [
  ["engine-service", "موتور و سرویس"],
  ["brakes-suspension", "ترمز و تعلیق"],
  ["electrical-ignition", "برق و جرقه"],
  ["filters", "فیلترها"],
].entries())
  categories[slug] = (
    await call("POST", "/admin/catalog/categories", { slug, name, position: i + 1 })
  ).id;

const brands = {};
for (const [i, [slug, name]] of [
  ["bosch", "بوش"],
  ["ngk", "ان‌جی‌کی"],
  ["sachs", "زاکس"],
  ["mahle", "ماله"],
  ["ikco", "ایران‌خودرو"],
  ["saipa", "سایپا"],
].entries())
  brands[slug] = (await call("POST", "/admin/catalog/brands", { slug, name, position: i + 1 })).id;

const models = {};
for (const [slug, brand, name, yearFrom, yearTo] of [
  ["peugeot-206", "ikco", "پژو ۲۰۶", 1380, null],
  ["samand-lx", "ikco", "سمند LX", 1385, null],
  ["pride-131", "saipa", "پراید ۱۳۱", 1375, 1397],
  ["tiba", "saipa", "تیبا", 1388, null],
])
  models[slug] = (
    await call("POST", "/admin/catalog/vehicle-models", {
      brandId: brands[brand],
      slug,
      name,
      yearFrom,
      yearTo,
    })
  ).id;

const base = [
  ["brake-pad-front", "لنت ترمز جلو", "brakes-suspension", "bosch", 480000, 560000, 40],
  ["brake-disc", "دیسک ترمز", "brakes-suspension", "bosch", 1250000, null, 12],
  ["shock-absorber-rear", "کمک‌فنر عقب", "brakes-suspension", "sachs", 2100000, 2400000, 8],
  ["shock-absorber-front", "کمک‌فنر جلو", "brakes-suspension", "sachs", 2650000, null, 0],
  ["oil-filter", "فیلتر روغن", "filters", "mahle", 145000, null, 120],
  ["air-filter", "فیلتر هوا", "filters", "mahle", 185000, 210000, 60],
  ["cabin-filter", "فیلتر کابین", "filters", "bosch", 120000, null, 75],
  ["fuel-filter", "فیلتر بنزین", "filters", "mahle", 160000, null, 33],
  ["spark-plug-set", "ست شمع موتور", "electrical-ignition", "ngk", 390000, 450000, 90],
  ["ignition-coil", "بوبین", "electrical-ignition", "bosch", 980000, null, 15],
  ["battery-65ah", "باتری ۶۵ آمپر", "electrical-ignition", "bosch", 4200000, 4600000, 6],
  ["alternator-belt", "تسمه دینام", "electrical-ignition", "mahle", 210000, null, 48],
  ["timing-belt-kit", "کیت تسمه تایم", "engine-service", "mahle", 1850000, 2000000, 20],
  ["water-pump", "پمپ آب", "engine-service", "ikco", 950000, null, 0],
  [
    "engine-oil-5w30",
    "روغن موتور ۵W-۳۰ چهار لیتری",
    "engine-service",
    "bosch",
    1320000,
    1450000,
    200,
  ],
  ["thermostat", "ترموستات", "engine-service", "ikco", 175000, null, 54],
  ["head-gasket", "واشر سرسیلندر", "engine-service", "ikco", 720000, null, 14],
  ["clutch-kit", "کیت کلاچ", "engine-service", "sachs", 3350000, 3700000, 9],
];
const fit = {
  "peugeot-206": [1380, 1402],
  "samand-lx": [1385, 1402],
  "pride-131": [1375, 1397],
  tiba: [1388, 1402],
};
let n = 0;
for (const [slug, name, cat, brand, price, compareAtPrice, stock] of base) {
  n += 1;
  const modelSlugs = Object.keys(fit).slice(n % 2, (n % 2) + 2 + (n % 2));
  const product = await call("POST", "/admin/catalog/products", {
    slug,
    sku: `DK-${1000 + n}`,
    partNumber: `PN-${48200 + n * 7}`,
    name,
    description: `${name}؛ قطعهٔ اصلی با ضمانت اصالت، آمادهٔ ارسال از انبار تهران.`,
    categoryId: categories[cat],
    brandId: brands[brand],
    price,
    compareAtPrice,
    stock,
    specs: [
      { name: "وزن", value: `${200 + n * 35} گرم` },
      { name: "کشور سازنده", value: n % 3 ? "آلمان" : "ایران" },
    ],
    fitments: modelSlugs.map((m) => ({
      vehicleModelId: models[m],
      yearFrom: fit[m][0],
      yearTo: fit[m][1],
    })),
    labels: n % 5 === 0 ? ["best_seller"] : n % 7 === 0 ? ["popular"] : [],
  });
  await call("POST", `/admin/catalog/products/${product.id}/publish`);
}
process.stdout.write(
  `seeded: ${Object.keys(categories).length} categories, ${Object.keys(brands).length} brands, ${Object.keys(models).length} models, ${n} products\n`,
);
