import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import styles from "@styles/layouts/container.module.css";

export function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.container, className)} {...rest} />;
}
