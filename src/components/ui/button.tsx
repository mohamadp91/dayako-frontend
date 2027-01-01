import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

import { cn } from "@/lib/cn";
import styles from "@styles/components/button.module.css";

type Variant = "primary" | "secondary" | "onDark" | "danger";
type Size = "default" | "small";

const classes = (variant: Variant, size: Size, className?: string) =>
  cn(styles.base, styles[variant], size === "small" && styles.small, className);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export function Button({
  variant = "primary",
  size = "default",
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  return <button type={type} className={classes(variant, size, className)} {...rest} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

/** A link that looks like a button (navigation, not an action). */
export function ButtonLink({
  variant = "primary",
  size = "default",
  className,
  ...rest
}: ButtonLinkProps) {
  return <Link className={classes(variant, size, className)} {...rest} />;
}
