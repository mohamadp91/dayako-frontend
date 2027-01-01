import type { z } from "zod";

import type {
  brandSchema,
  categorySchema,
  productCardSchema,
  productDetailSchema,
  vehicleModelSchema,
} from "@/schemas/catalog.schema";

export type Category = z.infer<typeof categorySchema>;
export type Brand = z.infer<typeof brandSchema>;
export type VehicleModel = z.infer<typeof vehicleModelSchema>;
export type ProductCard = z.infer<typeof productCardSchema>;
export type ProductDetail = z.infer<typeof productDetailSchema>;
