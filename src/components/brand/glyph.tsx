import {
  Bird,
  BookOpen,
  Briefcase,
  Camera,
  Cat,
  ChefHat,
  Clapperboard,
  Clock,
  Coffee,
  Croissant,
  Dog,
  Donut,
  Droplets,
  Dumbbell,
  Flower2,
  Footprints,
  Gamepad2,
  Globe,
  Hand,
  Handshake,
  Headphones,
  Hourglass,
  KeyRound,
  Languages,
  Laptop,
  Laugh,
  LockKeyhole,
  Mailbox,
  MapPin,
  MessageCircle,
  Moon,
  Music,
  Palette,
  Panda,
  PartyPopper,
  PawPrint,
  Pencil,
  Plane,
  Rainbow,
  Rocket,
  ShieldCheck,
  Sparkles,
  Squirrel,
  Sun,
  SunMoon,
  Target,
  Volleyball,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Koffito doesn't show emoji. Survey answers, interests and avatars are still stored as emoji
 * (the API and existing profiles use them), so every place that used to print one draws the
 * matching line icon instead.
 */
const glyphs: Record<string, LucideIcon> = {
  "☕": Coffee,
  "👋": Hand,
  "🔐": LockKeyhole,
  "🔑": KeyRound,
  "🔓": LockKeyhole,
  "📬": Mailbox,
  "🫗": Droplets,
  "🎉": PartyPopper,
  "✏": Pencil,
  "🧹": Sparkles,
  "🛡": ShieldCheck,
  "📍": MapPin,
  "💬": MessageCircle,
  "🤝": Handshake,
  "🥱": Hourglass,
  "🚀": Rocket,
  "⚽": Volleyball,
  "🎬": Clapperboard,
  "🍳": ChefHat,
  "📚": BookOpen,
  "🥾": Footprints,
  "✈": Plane,
  "🎨": Palette,
  "✨": Sparkles,
  "🎯": Target,
  "💼": Briefcase,
  "🌍": Globe,
  "🎵": Music,
  "😂": Laugh,
  "🕰": Clock,
  "🚶": Footprints,
  "🌙": Moon,
  "☀": Sun,
  "🌗": SunMoon,
  "🎮": Gamepad2,
  "📷": Camera,
  "🏃": Dumbbell,
  "🐶": Dog,
  "💻": Laptop,
  "🗣": Languages,
  "🦊": Squirrel,
  "🐻": PawPrint,
  "🐱": Cat,
  "🦉": Bird,
  "🐼": Panda,
  "🌻": Flower2,
  "🍩": Donut,
  "🥐": Croissant,
  "🎧": Headphones,
  "🌈": Rainbow,
};

/** The icon for a stored emoji value (coffee cup when unknown). */
export function glyphFor(emoji?: string | null): LucideIcon {
  if (!emoji) return Coffee;
  return glyphs[emoji.replace(/️/g, "")] ?? Coffee;
}

export type GlyphProps = {
  emoji?: string | null;
  size?: number;
  strokeWidth?: number;
  className?: string;
};

/** Line icon standing in for a stored emoji. Inherits the text color. */
export function Glyph({ emoji, size = 20, strokeWidth = 2, className }: GlyphProps) {
  const Icon = glyphFor(emoji);
  return <Icon aria-hidden size={size} strokeWidth={strokeWidth} className={cn("shrink-0", className)} />;
}
