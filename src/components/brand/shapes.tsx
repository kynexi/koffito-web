import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Glyph } from "./glyph";

/** Soft organic shapes used behind icons and in hero panels. All drawn in a 200×200 box. */
export type ShapeName = "blob" | "scallop" | "arch" | "pebble" | "clover";

function scallop(bumps: number, outer: number, inner: number) {
  const points: string[] = [];
  for (let i = 0; i < bumps; i++) {
    const a0 = (i / bumps) * Math.PI * 2;
    const a1 = ((i + 0.5) / bumps) * Math.PI * 2;
    const a2 = ((i + 1) / bumps) * Math.PI * 2;
    const p0 = [100 + inner * Math.cos(a0), 100 + inner * Math.sin(a0)];
    const c = [100 + outer * 1.12 * Math.cos(a1), 100 + outer * 1.12 * Math.sin(a1)];
    const p2 = [100 + inner * Math.cos(a2), 100 + inner * Math.sin(a2)];
    if (i === 0) points.push(`M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`);
    points.push(`Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`);
  }
  return points.join("") + "Z";
}

export const shapePaths: Record<ShapeName, string> = {
  blob: "M146 32c25 16 44 44 44 74 0 33-21 62-50 77-28 15-62 15-90 2C22 171 6 141 10 110c4-30 19-54 41-72 27-22 66-22 95-6Z",
  scallop: scallop(10, 92, 84),
  arch: "M20 190V100a80 80 0 0 1 160 0v90Z",
  pebble: "M40 40c35-30 100-28 132 6 30 32 24 92-8 118-34 28-98 30-132 0C2 136 6 70 40 40Z",
  clover: "M100 18a42 42 0 0 1 41 50 42 42 0 1 1 0 64 42 42 0 1 1-82 0 42 42 0 1 1 0-64 42 42 0 0 1 41-50Z",
};

export type Tone = "latte" | "matcha" | "caramel" | "espresso" | "cream";

const tones: Record<Tone, { fill: string; ink: string }> = {
  latte: { fill: "rgb(var(--color-secondary))", ink: "rgb(var(--color-on-secondary))" },
  matcha: { fill: "rgb(var(--color-accent-soft))", ink: "rgb(var(--color-accent-strong))" },
  caramel: { fill: "rgb(var(--color-primary))", ink: "rgb(var(--color-on-primary))" },
  espresso: { fill: "rgb(var(--color-panel))", ink: "rgb(var(--color-on-panel))" },
  cream: { fill: "rgb(var(--color-surface))", ink: "rgb(var(--color-foreground))" },
};

export function toneInk(tone: Tone) {
  return tones[tone].ink;
}

export type ShapeProps = {
  shape: ShapeName;
  tone?: Tone;
  /** Any CSS color, overrides the tone. */
  fill?: string;
  className?: string;
  style?: CSSProperties;
};

/** A single decorative shape. Purely visual. */
export function Shape({ shape, tone = "latte", fill, className, style }: ShapeProps) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={cn("pointer-events-none", className)} style={style}>
      <path d={shapePaths[shape]} fill={fill ?? tones[tone].fill} />
    </svg>
  );
}

export type SpotProps = {
  /** A stored emoji value; drawn as its line icon. */
  emoji?: string;
  /** Or any custom content. */
  children?: ReactNode;
  shape?: ShapeName;
  tone?: Tone;
  size?: number;
  className?: string;
};

/** Icon sitting on an organic shape: the stand-in for the old emoji circles. */
export function Spot({ emoji, children, shape = "scallop", tone = "latte", size = 96, className }: SpotProps) {
  return (
    <div
      aria-hidden
      className={cn("group/spot relative flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size, color: tones[tone].ink }}>
      <Shape
        shape={shape}
        tone={tone}
        className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover/spot:rotate-[24deg]"
      />
      <div className="relative">{children ?? <Glyph emoji={emoji} size={Math.round(size * 0.4)} strokeWidth={1.8} />}</div>
    </div>
  );
}

/** Four-point sparkle star. */
export function Sparkle({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("pointer-events-none", className)} style={style}>
      <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" fill="currentColor" />
    </svg>
  );
}

/** Loose hand-drawn squiggle line. */
export function Squiggle({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 160 40" fill="none" preserveAspectRatio="none" className={cn("pointer-events-none", className)} style={style}>
      <path
        d="M4 28c14-22 26-22 34 0s22 22 34 0 24-22 34 0 22 22 34 0 14-14 16-12"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
