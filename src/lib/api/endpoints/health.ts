import "server-only";

import { healthSchema } from "@/schemas/health.schema";

import { apiGet } from "../server-client";

export const getReadiness = () =>
  apiGet({ path: "/health/ready", schema: healthSchema, revalidate: false, unprefixed: true });
