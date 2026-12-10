import { Glyph } from "@/components/brand/glyph";

import { Icon, Text } from "@/components/ui";
import type { SurveyOption } from "@/data/survey";
import { cn } from "@/lib/cn";

export type OptionListProps = {
  options: SurveyOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  /** Maximum number of answers; 1 behaves like radio buttons. */
  max: number;
};

/** Tappable answer rows. Single-choice swaps the answer; multi-choice stops at `max`. */
export function OptionList({ options, selected, onChange, max }: OptionListProps) {
  const single = max === 1;
  const full = !single && selected.length >= max;

  const toggle = (key: string) => {
    if (single) return onChange([key]);
    if (selected.includes(key)) return onChange(selected.filter((item) => item !== key));
    if (!full) onChange([...selected, key]);
  };

  return (
    <div role={single ? "radiogroup" : "group"} className="gap-3">
      {options.map((option) => {
        const active = selected.includes(option.key);
        const disabled = full && !active;

        return (
          <button type="button"
            key={option.key}
            role={single ? "radio" : "checkbox"}
            aria-label={option.label}
            aria-checked={active}
            disabled={disabled}
            onClick={() => toggle(option.key)}
            className={cn(
              "min-h-[60px] flex-row items-center gap-3 rounded-3xl border-2 px-4 py-3",
              active ? "border-primary bg-secondary" : "border-transparent bg-surface",
              disabled && "opacity-50",
            )}>
            {option.emoji && (
              <div className={cn("h-10 w-10 items-center justify-center rounded-full", active ? "bg-accent-soft text-accent-strong" : "bg-surface-muted text-foreground")}>
                <Glyph emoji={option.emoji} size={20} />
              </div>
            )}
            <Text variant="label" tone={active ? "on-secondary" : "default"} className="flex-1">
              {option.label}
            </Text>
            <Icon
              name={active ? (single ? "radio-button-on" : "checkmark-circle") : single ? "radio-button-off" : "ellipse-outline"}
              size={24}
              color={active ? "primary" : "border"}
            />
          </button>
        );
      })}
    </div>
  );
}
