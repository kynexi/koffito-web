import { type PointerEvent, useRef, useState } from "react";

import { cn } from "@/lib/cn";

/**
 * Line illustration of two cups talking. It leans toward the pointer (parallax), the bubbles
 * bob, the steam drifts, and a click makes the cups clink. Decorative only.
 */
export function CoffeeTalkIllustration({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [clinks, setClinks] = useState(0);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    setTilt({
      x: ((event.clientX - box.left) / box.width - 0.5) * 2,
      y: ((event.clientY - box.top) / box.height - 0.5) * 2,
    });
  };

  const layer = (depth: number) => ({
    transform: `translate(${tilt.x * depth}px, ${tilt.y * depth}px)`,
    transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1)",
  });

  const ink = "rgb(var(--color-foreground))";
  const line = { stroke: ink, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };

  return (
    <div
      ref={ref}
      aria-hidden
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      onClick={() => setClinks((value) => value + 1)}
      className={cn("koffito-illustration relative cursor-pointer select-none", className)}>
      <svg viewBox="0 0 420 320" className="h-full w-full overflow-visible">
        {/* Background shapes */}
        <g style={layer(-6)}>
          <path
            d="M70 170c-10-60 40-110 120-112 70-2 150 20 170 80 22 66-20 140-110 150-90 10-170-50-180-118Z"
            fill="rgb(var(--color-secondary))"
          />
          <circle cx="352" cy="64" r="34" fill="rgb(var(--color-accent-soft))" />
          <path d="M28 96a20 20 0 0 1 40 0v30H28Z" fill="rgb(var(--color-accent))" opacity="0.9" />
        </g>

        {/* Squiggle + sparkles */}
        <g style={layer(10)}>
          <path d="M300 286c10-12 18-12 24 0s14 12 24 0 16-12 22 0" {...line} stroke="rgb(var(--color-primary))" />
          <path
            className="koffito-twinkle"
            d="M48 40c1 8 5 12 13 13-8 1-12 5-13 13-1-8-5-12-13-13 8-1 12-5 13-13Z"
            fill="rgb(var(--color-accent))"
          />
          <path
            className="koffito-twinkle [animation-delay:700ms]"
            d="M392 168c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"
            fill="rgb(var(--color-primary))"
          />
        </g>

        {/* Left cup: steam becomes a bubble that says hey */}
        <g style={layer(4)}>
          <g className="koffito-bob">
            <path d="M58 46h104a20 20 0 0 1 20 20v22a20 20 0 0 1-20 20h-52l-14 16v-16H58a20 20 0 0 1-20-20V66a20 20 0 0 1 20-20Z" {...line} fill="rgb(var(--color-surface))" />
            <text x="110" y="86" textAnchor="middle" fontFamily="'Bricolage Grotesque Variable', Nunito, sans-serif" fontWeight="800" fontSize="26" fill={ink}>
              hey!
            </text>
          </g>
          <path className="koffito-steam" d="M112 160c-10-10 8-16 0-28" {...line} strokeWidth={3} />
          <g key={`l${clinks}`} className={cn(clinks > 0 && "koffito-clink-left")} style={{ transformOrigin: "150px 250px" }}>
            <path d="M74 168h104v26a46 46 0 0 1-46 46h-12a46 46 0 0 1-46-46Z" {...line} fill="rgb(var(--color-surface))" />
            <path d="M84 176h84" stroke="rgb(var(--color-primary))" strokeWidth="6" strokeLinecap="round" />
            <path d="M74 180h-8a16 16 0 0 0 0 32h12" {...line} />
            <path d="M52 254c40 12 116 12 150 0" {...line} />
          </g>
        </g>

        {/* Right cup: steam becomes a bubble that's still typing */}
        <g style={layer(7)}>
          <g className="koffito-bob [animation-delay:900ms]">
            <path d="M262 98h92a20 20 0 0 1 20 20v18a20 20 0 0 1-20 20h-58l-14 16v-16h-20a20 20 0 0 1-20-20v-18a20 20 0 0 1 20-20Z" {...line} fill="rgb(var(--color-accent-soft))" />
            <circle className="koffito-typing" cx="282" cy="127" r="6" fill="rgb(var(--color-accent-strong))" />
            <circle className="koffito-typing [animation-delay:160ms]" cx="308" cy="127" r="6" fill="rgb(var(--color-accent-strong))" />
            <circle className="koffito-typing [animation-delay:320ms]" cx="334" cy="127" r="6" fill="rgb(var(--color-accent-strong))" />
          </g>
          <path className="koffito-steam [animation-delay:500ms]" d="M290 198c-10-8 8-14 0-24" {...line} strokeWidth={3} />
          <g key={`r${clinks}`} className={cn(clinks > 0 && "koffito-clink-right")} style={{ transformOrigin: "250px 260px" }}>
            <path d="M232 204h96v22a42 42 0 0 1-42 42h-12a42 42 0 0 1-42-42Z" {...line} fill="rgb(var(--color-surface))" />
            <path d="M242 212h76" stroke="rgb(var(--color-accent))" strokeWidth="6" strokeLinecap="round" />
            <path d="M328 214h8a15 15 0 0 1 0 30h-12" {...line} />
            <path d="M214 282c36 11 104 11 136 0" {...line} />
          </g>
        </g>
      </svg>
    </div>
  );
}
