import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";
import styles from "@styles/components/button.module.css";

export function TextLink({ className, ...rest }: ComponentProps<typeof Link>) {
  return <Link className={cn(styles.text, className)} {...rest} />;
}
