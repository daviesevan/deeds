import type { HTMLAttributes } from "react";

export type BadgeVariant = "promo" | "yellow" | "purple" | "coral" | "teal" | "neutral";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

export function Badge({ variant = "neutral", className, ...props }: BadgeProps) {
  return <span className={`badge badge-${variant}${className ? ` ${className}` : ""}`} {...props} />;
}
