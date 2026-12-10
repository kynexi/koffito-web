import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, type PointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

export type CardSliderProps = {
  children: ReactNode;
  /** Read by screen readers for the whole carousel. */
  label: string;
  /** Width of each slide, e.g. "78%" or "260px". */
  slideWidth?: string;
  /** Let the track run this many px past the right edge (a peek of the next card), controls stay inside. */
  bleed?: number;
  /** "light" for controls on a dark panel. */
  controls?: "default" | "light";
  className?: string;
};

/**
 * Horizontal cards you can swipe, drag with the mouse, or step through with the arrows.
 * Built on native scroll-snap, so touch, trackpad and keyboard scrolling all just work.
 */
export function CardSlider({ children, label, slideWidth = "78%", bleed = 0, controls = "default", className }: CardSliderProps) {
  const track = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const [active, setActive] = useState(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const center = el.scrollLeft + 8;
    let index = 0;
    items.forEach((item, i) => {
      if (item.offsetLeft - el.offsetLeft <= center) index = i;
    });
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) index = items.length - 1;
    setActive(index);
  }, []);

  useEffect(() => {
    update();
  }, [update, slides.length]);

  const goTo = (index: number) => {
    const el = track.current;
    const item = el?.children[Math.max(0, Math.min(index, slides.length - 1))] as HTMLElement | undefined;
    if (!el || !item) return;
    el.scrollTo({ left: item.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  // Mouse drag (touch already scrolls natively).
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !track.current) return;
    drag.current = { x: event.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = track.current;
    if (!drag.current || !el) return;
    const dx = event.clientX - drag.current.x;
    if (Math.abs(dx) > 4) {
      drag.current.moved = true;
      el.style.scrollSnapType = "none";
      el.scrollLeft = drag.current.left - dx;
    }
  };
  const endDrag = () => {
    const el = track.current;
    if (!drag.current || !el) return;
    const moved = drag.current.moved;
    drag.current = null;
    justDragged.current = moved;
    if (!moved) return;
    el.style.scrollSnapType = "";
    update();
    // Snap to the slide closest to where the drag ended.
    const items = Array.from(el.children) as HTMLElement[];
    let best = 0;
    items.forEach((item, i) => {
      const distance = Math.abs(item.offsetLeft - el.offsetLeft - el.scrollLeft);
      if (distance < Math.abs(items[best].offsetLeft - el.offsetLeft - el.scrollLeft)) best = i;
    });
    goTo(best);
  };

  const light = controls === "light";
  const arrow = cn(
    "flex size-11 items-center justify-center rounded-full border transition-colors disabled:opacity-35",
    light
      ? "border-on-panel/25 text-on-panel hover:bg-on-panel/10"
      : "border-border bg-surface text-foreground hover:border-primary/40",
  );

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn("flex min-w-0 flex-col gap-5", className)}>
      <div
        ref={track}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(event) => {
          // A drag that ends on a link should not open it.
          if (justDragged.current) {
            event.preventDefault();
            event.stopPropagation();
            justDragged.current = false;
          }
        }}
        style={bleed ? { marginRight: -bleed, paddingRight: bleed, scrollPaddingRight: bleed } : undefined}
        className="no-scrollbar flex !flex-row snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth md:cursor-grab md:active:cursor-grabbing">
        {slides.map((slide, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            className="shrink-0 snap-start"
            style={{ width: slideWidth }}>
            {slide}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div className="flex !flex-row items-center justify-between gap-4">
          <div className="flex !flex-row items-center gap-1.5">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === active}
                onClick={() => goTo(index)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  index === active ? "w-7 bg-accent" : light ? "w-2 bg-on-panel/30" : "w-2 bg-border",
                )}
              />
            ))}
          </div>
          <div className="flex !flex-row gap-2">
            <button type="button" aria-label="Previous" disabled={active === 0} onClick={() => goTo(active - 1)} className={arrow}>
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next"
              disabled={active === slides.length - 1}
              onClick={() => goTo(active + 1)}
              className={arrow}>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
