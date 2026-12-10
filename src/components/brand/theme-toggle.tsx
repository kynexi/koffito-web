import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/cn";
import { useKoffitoTheme } from "@/theme/theme-provider";

/** Sliding sun/moon switch. Light is the default; the choice is remembered on this device. */
export function ThemeToggle({ className }: { className?: string }) {
  const { scheme, toggle } = useKoffitoTheme();
  const dark = scheme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={cn(
        "relative inline-flex h-10 w-[76px] shrink-0 flex-row items-center justify-between rounded-full border border-border bg-surface px-2.5 text-muted transition-colors hover:border-primary/40",
        className,
      )}>
      <Sun aria-hidden size={16} strokeWidth={2.2} />
      <Moon aria-hidden size={16} strokeWidth={2.2} />
      <span
        aria-hidden
        className={cn(
          "absolute top-[3px] flex size-8 items-center justify-center rounded-full bg-foreground text-background shadow-soft transition-transform duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)]",
          dark ? "translate-x-[37px]" : "translate-x-0",
        )}
        style={{ left: 3 }}>
        {dark ? <Moon size={15} strokeWidth={2.4} /> : <Sun size={15} strokeWidth={2.4} />}
      </span>
    </button>
  );
}
