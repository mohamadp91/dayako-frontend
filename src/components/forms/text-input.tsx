import type { InputHTMLAttributes, Ref } from "react";

import { cn } from "@/lib/cn";
import styles from "@styles/components/field.module.css";

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
  /** Mobile, OTP, email, postal code and URL fields are left-to-right. */
  ltr?: boolean;
};

export function TextInput({ ltr, className, dir, ...rest }: TextInputProps) {
  return (
    <input
      dir={dir ?? (ltr ? "ltr" : undefined)}
      className={cn(styles.control, ltr && "ltr-field", className)}
      {...rest}
    />
  );
}
