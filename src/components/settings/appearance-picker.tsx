import { Check, Moon, Sun } from "lucide-react";

import { cn } from "@/lib/cn";
import type { ColorScheme } from "@/theme/tokens";
import { palette } from "@/theme/tokens";
import { useKoffitoTheme } from "@/theme/theme-provider";

const options: { scheme: ColorScheme; label: string; text: string; icon: typeof Sun }[] = [
  { scheme: "light", label: "Light", text: "Cream and latte, for daytime", icon: Sun },
  { scheme: "dark", label: "Dark", text: "Soft mocha greys, easy at night", icon: Moon },
];

/** Two mini previews of the app; picking one switches the whole theme. The only theme switch in Koffito. */
export function AppearancePicker() {
  const { scheme, setScheme } = useKoffitoTheme();

  return (
    <div role="radiogroup" aria-label="Appearance" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {options.map((option) => {
        const selected = option.scheme === scheme;
        const c = palette[option.scheme];
        return (
          <button
            key={option.scheme}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setScheme(option.scheme)}
            className={cn(
              "group !flex !flex-col gap-4 rounded-[28px] border-2 bg-surface p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-raised",
              selected ? "border-accent shadow-soft" : "border-border",
            )}>
            {/* Mini app preview drawn in that theme's own colors */}
            <div
              aria-hidden
              className="!flex h-36 !flex-row gap-2 overflow-hidden rounded-[20px] p-2.5"
              style={{ background: c.background }}>
              <div className="!flex w-1/4 !flex-col gap-1.5 rounded-xl p-2" style={{ background: c["surface-muted"] }}>
                <span className="h-2.5 w-3/4 rounded-full" style={{ background: c.foreground, opacity: 0.8 }} />
                <span className="mt-1 h-4 rounded-full" style={{ background: c.foreground }} />
                <span className="h-4 rounded-full" style={{ background: c.surface }} />
                <span className="h-4 rounded-full" style={{ background: c.surface }} />
              </div>
              <div className="!flex flex-1 !flex-col gap-2">
                <div className="relative !flex h-14 !flex-row items-end overflow-hidden rounded-xl p-2" style={{ background: c.panel }}>
                  <span className="h-3 w-1/2 rounded-full" style={{ background: c["on-panel"] }} />
                  <span
                    className="absolute -right-3 -top-3 size-12 rounded-full transition-transform duration-500 group-hover:scale-125"
                    style={{ background: c.accent, opacity: 0.6 }}
                  />
                </div>
                <div className="!flex flex-1 !flex-row gap-2">
                  <span className="flex-1 rounded-xl" style={{ background: c["accent-soft"] }} />
                  <span className="flex-1 rounded-xl" style={{ background: c.secondary }} />
                  <span className="flex-1 rounded-xl" style={{ background: c.primary }} />
                </div>
              </div>
            </div>

            <div className="!flex !flex-row items-center gap-3">
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-full transition-all duration-300 group-hover:rotate-[-12deg]",
                  selected ? "bg-accent text-on-accent" : "bg-surface-muted text-foreground",
                )}>
                <option.icon size={20} />
              </span>
              <span className="!flex flex-1 !flex-col">
                <span className="font-display text-xl leading-tight text-foreground">{option.label}</span>
                <span className="font-body text-[15px] text-muted">{option.text}</span>
              </span>
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border-2 transition-all duration-300",
                  selected ? "scale-100 border-accent bg-accent text-on-accent" : "scale-90 border-border text-transparent",
                )}>
                <Check size={15} strokeWidth={3} />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
