import type { CSSProperties, ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** Stagger in milliseconds. */
  delay?: number;
  as?: "div" | "li" | "article" | "p";
};

/**
 * Marks a block for a restrained entrance (24px rise + fade). Content is visible by default:
 * <RevealObserver/> only hides blocks that are below the fold once JavaScript is running, so
 * nothing is ever hidden for crawlers, no-JS visitors, or reduced-motion users.
 */
export function Reveal({ children, className, delay = 0, as: Tag = "div" }: Props) {
  return (
    <Tag className={className} data-reveal="" style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}
