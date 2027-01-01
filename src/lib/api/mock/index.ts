// Fixtures for endpoints the backend does not have yet, and for offline work.
// Dynamically imported only outside production (see server-client.ts).

type Query = Record<string, string | number | boolean | undefined>;
type MockResult = { data: unknown; meta?: Record<string, unknown> };
type Handler = (query: Query) => MockResult;

const category = (n: number, slug: string, name: string) => ({
  id: `00000000-0000-4000-8000-00000000000${n}`,
  parentId: null,
  slug,
  name,
  imageUrl: null,
  position: n,
  isActive: true,
});

const handlers: Record<string, Handler> = {
  "GET /health/ready": () => ({ data: { status: "ok" } }),
  "GET /categories": () => ({
    data: {
      items: [
        category(1, "engine-service", "موتور و سرویس"),
        category(2, "brakes-suspension", "ترمز و تعلیق"),
        category(3, "electrical-ignition", "برق و جرقه"),
        category(4, "filters", "فیلترها"),
      ],
    },
  }),
};

export function mockResponse(method: string, path: string, query: Query): MockResult | undefined {
  return handlers[`${method} ${path}`]?.(query);
}
