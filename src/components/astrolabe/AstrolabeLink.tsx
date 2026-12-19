"use client";

import Link, { type LinkProps } from "next/link";
import { useAstrolabeTransition } from "./AstrolabeTransitionProvider";

type AnchorProps = Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof LinkProps
>;

export interface AstrolabeLinkProps extends LinkProps, AnchorProps {
  children: React.ReactNode;
}

export function AstrolabeLink({
  href,
  onClick,
  children,
  ...rest
}: AstrolabeLinkProps) {
  const { navigate } = useAstrolabeTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    ) {
      return;
    }

    const hrefStr = typeof href === "string" ? href : href.pathname || "/";
    if (hrefStr.startsWith("/") && !hrefStr.startsWith("//") && !hrefStr.includes("#")) {
      e.preventDefault();
      navigate(hrefStr);
    }
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
