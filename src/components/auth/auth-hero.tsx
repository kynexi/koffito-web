import { Spot, type ShapeName, type Tone } from "@/components/brand/shapes";
import { Text } from "@/components/ui";

export type AuthHeroProps = {
  /** Stored emoji key for the illustration (drawn as a line icon, never as an emoji). */
  emoji?: string;
  title: string;
  subtitle: string;
  size?: "md" | "lg";
  tone?: Tone;
  shape?: ShapeName;
};

/** Big bold title with a small illustration on the right, shared by the auth screens. */
export function AuthHero({ emoji = "☕", title, subtitle, size = "md", tone = "matcha", shape = "scallop" }: AuthHeroProps) {
  const large = size === "lg";

  return (
    <div className="flex-row items-center justify-between gap-6 animate-in fade-in slide-in-from-bottom-[25px] duration-300">
      <div className="flex-1 gap-3">
        <Text as="h1" className={large ? "font-display text-[52px] leading-[1]" : "font-display text-[40px] leading-[1.05] md:text-[48px]"}>
          {title}
        </Text>
        <Text tone="muted" className="max-w-sm text-[17px] leading-relaxed">
          {subtitle}
        </Text>
      </div>
      <Spot emoji={emoji} tone={tone} shape={shape} size={large ? 120 : 92} className="hidden min-[400px]:flex" />
    </div>
  );
}
