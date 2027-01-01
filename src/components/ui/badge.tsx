import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import styles from "@styles/components/badge.module.css";

type Tone = "neutral" | "ok" | "pending" | "error";

export function Badge({
  tone = "neutral",
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return <span className={cn(styles.base, styles[tone], className)} {...rest} />;
}
