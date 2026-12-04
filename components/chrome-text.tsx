import type { ComponentPropsWithoutRef } from "react";

type ChromeTextProps = ComponentPropsWithoutRef<"span"> & {
  as?: "span" | "h1" | "h2" | "h3";
};

export function ChromeText({ as: Element = "span", className, ...props }: ChromeTextProps) {
  return <Element className={className ? `chrome-text ${className}` : "chrome-text"} {...props} />;
}
