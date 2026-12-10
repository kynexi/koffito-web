import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Spot, type Tone } from "@/components/brand/shapes";
import { Text } from "./text";

export type StateViewProps = {
  /** Omit or pass "" to drop the circle entirely. */
  emoji?: string;
  title: string;
  description?: string;
  /** Color of the shape behind the icon. */
  tone?: Tone;
  action?: ReactNode;
  className?: string;
};

/** Shared friendly layout for EmptyState and ErrorState. */
export function StateView({ emoji, title, description, tone = "latte", action, className }: StateViewProps) {
  return (
    <div className={cn("items-center justify-center gap-5 px-8 py-10 animate-in fade-in duration-300", className)}>
      {emoji ? <Spot emoji={emoji} tone={tone} shape="scallop" size={112} /> : null}
      <div className="max-w-xs items-center gap-1.5">
        <Text variant="title" className="text-center font-display text-[30px] leading-[34px]">
          {title}
        </Text>
        {description && (
          <Text tone="muted" className="text-center">
            {description}
          </Text>
        )}
      </div>
      {/* Buttons align to the start, so center them with a row. */}
      {action && <div className="flex-row justify-center">{action}</div>}
    </div>
  );
}
