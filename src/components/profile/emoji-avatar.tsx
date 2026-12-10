
import { Glyph } from "@/components/brand/glyph";
import { cn } from "@/lib/cn";

export type EmojiAvatarSize = "sm" | "md" | "lg" | "xl";

export type EmojiAvatarProps = {
  emoji?: string;
  size?: EmojiAvatarSize;
  className?: string;
};

const sizes: Record<EmojiAvatarSize, { box: string; icon: number }> = {
  sm: { box: "h-10 w-10", icon: 20 },
  md: { box: "h-14 w-14", icon: 26 },
  lg: { box: "h-20 w-20", icon: 36 },
  xl: { box: "h-28 w-28", icon: 50 },
};

/** Round avatar for the signed-in user. The stored choice is an emoji key, drawn as a line icon. */
export function EmojiAvatar({ emoji = "☕", size = "md", className }: EmojiAvatarProps) {
  return (
    <div
      role="image"
      aria-label="Your avatar"
      className={cn("items-center justify-center rounded-full bg-secondary text-on-secondary", sizes[size].box, className)}>
      <Glyph emoji={emoji} size={sizes[size].icon} strokeWidth={1.7} />
    </div>
  );
}
