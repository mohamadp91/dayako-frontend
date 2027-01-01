// npm run i18n:check — a script, not a test. Fails when:
//  1. a key used in code is missing from a namespace,
//  2. a namespace has keys that no code uses (namespaces read dynamically are exempt),
//  3. a call does not pass every {placeholder} its message declares.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const LOCALE_DIR = "messages/fa";
const EXEMPT_UNUSED = new Set(["errors", "validation"]); // keys resolved from codes at runtime

const flatten = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" && v !== null
      ? flatten(v, `${prefix}${k}.`)
      : [[`${prefix}${k}`, String(v)]],
  );

const messages = {};
for (const file of readdirSync(LOCALE_DIR).filter((f) => f.endsWith(".json"))) {
  messages[file.replace(".json", "")] = new Map(
    flatten(JSON.parse(readFileSync(join(LOCALE_DIR, file), "utf8"))),
  );
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [".ts", ".tsx"].includes(extname(p)) ? [p] : [];
  });

const errors = [];
const used = new Map(); // "ns.key" -> true

const placeholders = (text) => {
  const names = new Set();
  let depth = 0,
    token = "";
  for (const ch of text) {
    if (ch === "{") {
      depth += 1;
      token = "";
    } else if (ch === "}") {
      if (depth === 1 && token) names.add(token.split(",")[0].trim());
      depth -= 1;
      token = "";
    } else if (depth === 1) token += ch;
  }
  return [...names].filter((n) => /^[A-Za-z_]\w*$/.test(n));
};

for (const file of walk("src")) {
  const src = readFileSync(file, "utf8");
  const vars = new Map(); // translator variable -> namespace path
  for (const m of src.matchAll(
    /(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*"([^"]+)"\s*\)/g,
  ))
    vars.set(m[1], m[2]);
  for (const m of src.matchAll(
    /const\s*\[([^\]]+)\]\s*=\s*await\s+Promise\.all\(\[([\s\S]*?)\]\)/g,
  )) {
    const names = m[1].split(",").map((s) => s.trim());
    const calls = [...m[2].matchAll(/getTranslations\(\s*"([^"]+)"\s*\)/g)].map((c) => c[1]);
    names.forEach((n, i) => calls[i] && vars.set(n, calls[i]));
  }
  for (const [name, nsPath] of vars) {
    const [ns, ...rest] = nsPath.split(".");
    const prefix = rest.length ? `${rest.join(".")}.` : "";
    for (const call of src.matchAll(
      new RegExp(`\\b${name}(?:\\.rich|\\.raw)?\\(\\s*"([\\w.]+)"(?:\\s*,\\s*\\{([^}]*)\\})?`, "g"),
    )) {
      const key = `${prefix}${call[1]}`;
      used.set(`${ns}.${key}`, true);
      const text = messages[ns]?.get(key);
      if (text === undefined) {
        errors.push(`${file}: missing key ${ns}.${key}`);
        continue;
      }
      const given = new Set(
        (call[2] ?? "")
          .split(",")
          .map((p) => p.split(":")[0].trim())
          .filter(Boolean),
      );
      for (const p of placeholders(text))
        if (!given.has(p)) errors.push(`${file}: ${ns}.${key} needs {${p}}`);
    }
  }
  // Keys built at runtime are declared next to the code: "// i18n-used: ns.key ns.key" or "// i18n-used-prefix: ns.prefix."
  for (const m of src.matchAll(/i18n-used:\s*([\w.\s]+)/g))
    for (const key of m[1].trim().split(/\s+/)) used.set(key, true);
  for (const m of src.matchAll(/i18n-used-prefix:\s*([\w.]+)/g)) {
    const [ns, ...rest] = m[1].split(".");
    for (const key of messages[ns]?.keys() ?? [])
      if (key.startsWith(rest.join("."))) used.set(`${ns}.${key}`, true);
  }
  // Config-driven keys (labelKey / headingKey) are shared by nav and footer.
  for (const m of src.matchAll(/(?:labelKey|headingKey):\s*"(\w+)"/g)) {
    for (const ns of ["nav", "footer"])
      if (messages[ns]?.has(m[1])) used.set(`${ns}.${m[1]}`, true);
  }
  for (const m of src.matchAll(/(?:useTranslations|getTranslations)\(\s*"([^"]+)"\s*\)/g)) {
    if (!messages[m[1].split(".")[0]]) errors.push(`${file}: unknown namespace ${m[1]}`);
  }
}

for (const [ns, map] of Object.entries(messages)) {
  if (EXEMPT_UNUSED.has(ns)) continue;
  for (const key of map.keys())
    if (!used.has(`${ns}.${key}`)) errors.push(`unused key ${ns}.${key}`);
}

if (errors.length) {
  process.stderr.write(`i18n:check failed\n${errors.map((e) => `  - ${e}`).join("\n")}\n`);
  process.exit(1);
}
process.stdout.write(`i18n:check ok (${Object.keys(messages).length} namespaces)\n`);
