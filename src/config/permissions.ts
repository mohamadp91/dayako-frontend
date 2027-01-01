/** Roles exactly as the backend defines them (src/api/users/domain/value-objects/users.ts). */
export const ROLES = ["customer", "admin", "support", "warehouse", "editor"] as const;
export type Role = (typeof ROLES)[number];
export const STAFF_ROLES = ["admin", "support", "warehouse", "editor"] as const;

export const CAPABILITIES = [
  "admin.access",
  "catalog.manage",
  "stock.change",
  "orders.view",
  "orders.fulfil",
  "orders.cancel",
  "reviews.moderate",
  "payments.manage",
  "promotions.manage",
  "couriers.view",
  "couriers.manage",
  "users.manage",
] as const;
export type Capability = (typeof CAPABILITIES)[number];

/**
 * Derived from the backend decorators (@Staff / @AdminOnly). Admin passes every check there.
 * The UI uses this only to hide controls; the backend is the final authority.
 */
const MATRIX: Record<Exclude<Role, "customer" | "admin">, readonly Capability[]> = {
  support: [
    "admin.access",
    "orders.view",
    "orders.fulfil",
    "orders.cancel",
    "reviews.moderate",
    "couriers.view",
  ],
  warehouse: ["admin.access", "orders.view", "orders.fulfil", "stock.change", "couriers.view"],
  editor: ["admin.access", "catalog.manage", "stock.change"],
};

export function can(role: Role | undefined, capability: Capability): boolean {
  if (!role || role === "customer") return false;
  if (role === "admin") return true;
  return MATRIX[role].includes(capability);
}
