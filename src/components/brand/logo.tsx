import { cn } from "@/lib/cn";

export type LogoMarkProps = {
  size?: number;
  className?: string;
};

/**
 * The Koffito mark: steam rises out of the cup and turns into a speech bubble.
 * The cup takes the text color; the bubble is always matcha green.
 * Use the full logo once per screen (sidebar or welcome panel), never as decoration.
 */
export function LogoMark({ size = 40, className }: LogoMarkProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("koffito-mark shrink-0", className)}>
      <path
        className="koffito-mark-steam"
        d="M23 29c0-3-3-4-3-7v-6a7 7 0 0 1 7-7h17a7 7 0 0 1 7 7v2a7 7 0 0 1-7 7H33"
        stroke="rgb(var(--color-accent))"
        strokeWidth={4}
        pathLength={1}
      />
      <circle cx="31" cy="17" r="2.2" fill="rgb(var(--color-accent))" />
      <circle cx="39" cy="17" r="2.2" fill="rgb(var(--color-accent))" />
      <path d="M12 31h34v6a13 13 0 0 1-13 13h-8a13 13 0 0 1-13-13z" stroke="currentColor" strokeWidth={4} />
      <path d="M46 34h3a5 5 0 0 1 0 10h-4" stroke="currentColor" strokeWidth={4} />
      <path d="M9 56h40" stroke="currentColor" strokeWidth={4} />
    </svg>
  );
}

export type LogoProps = {
  /** Height of the mark in px; the wordmark scales with it. */
  size?: number;
  className?: string;
};

/** Mark + "koffito" wordmark. */
export function Logo({ size = 40, className }: LogoProps) {
  return (
    <span className={cn("group/logo inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      <span className="font-display leading-none" style={{ fontSize: size * 0.82 }}>
        koffito
      </span>
    </span>
  );
}
