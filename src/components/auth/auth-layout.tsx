import { CalendarHeart, MapPinned, MessagesSquare, UsersRound, type LucideIcon } from "lucide-react";
import { Outlet } from "react-router";

import { CardSlider } from "@/components/brand/card-slider";
import { Logo } from "@/components/brand/logo";
import { Shape, type ShapeName, Sparkle, Spot, Squiggle, type Tone } from "@/components/brand/shapes";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { cn } from "@/lib/cn";

type Step = { title: string; text: string; icon: LucideIcon; tone: Tone; shape: ShapeName; card: string };

const steps: Step[] = [
  {
    title: "Share what you love talking about",
    text: "A two-minute survey, so everyone at the table has something in common.",
    icon: MessagesSquare,
    tone: "cream",
    shape: "scallop",
    card: "bg-accent-soft text-foreground",
  },
  {
    title: "Pick a day that suits you",
    text: "Early espresso, a lunch break or a slow Sunday. Your calendar, your call.",
    icon: CalendarHeart,
    tone: "caramel",
    shape: "blob",
    card: "bg-secondary text-on-secondary",
  },
  {
    title: "The café stays a surprise",
    text: "We reveal where you're meeting a day before, so all you bring is curiosity.",
    icon: MapPinned,
    tone: "espresso",
    shape: "clover",
    card: "bg-surface text-foreground",
  },
  {
    title: "Small tables, real people",
    text: "Three to five strangers and a pot of coffee. No swiping, no endless profiles.",
    icon: UsersRound,
    tone: "latte",
    shape: "pebble",
    card: "bg-primary text-on-primary",
  },
];

/**
 * Signed-out pages. Wide screens: an espresso panel (the only place the logo appears) next to
 * the page itself; both run the full height so the two halves stay balanced.
 * Phones: just the page, which shows the logo itself.
 */
export function AuthLayout() {
  return (
    <div className="flex h-svh min-h-0 w-full bg-background">
      <aside className="hidden w-[48%] max-w-[760px] shrink-0 p-4 md:flex">
        <div className="relative flex flex-1 flex-col justify-between gap-8 overflow-hidden rounded-[36px] bg-panel p-8 text-on-panel ring-1 ring-inset ring-white/5 lg:p-12">
          {/* Decorative shapes */}
          <Shape
            shape="scallop"
            fill="rgb(var(--color-accent) / 0.14)"
            className="koffito-spin-slow absolute -right-24 -top-24 size-[340px]"
          />
          <Shape shape="arch" fill="rgb(var(--color-primary) / 0.28)" className="absolute -bottom-10 -left-12 size-[220px]" />
          <Sparkle className="absolute right-[18%] top-[30%] size-6 text-accent koffito-twinkle" />
          <Sparkle className="absolute bottom-[42%] right-10 size-4 text-primary koffito-twinkle [animation-delay:900ms]" />

          <Logo size={46} className="relative text-on-panel" />

          <div className="relative flex flex-col gap-4">
            <h2 className="flex flex-col whitespace-nowrap font-display text-[clamp(40px,7vh,66px)] leading-[1.02]">
              <span>Meet</span>
              <span>someone new</span>
              <span>over a good cup</span>
              <span>
                of{" "}
                <span className="relative inline-block text-accent">
                  coffee.
                  <Squiggle className="absolute -bottom-2 left-0 h-3 w-[92%] text-accent" />
                </span>
              </span>
            </h2>
          </div>

          <CardSlider label="How Koffito works" slideWidth="min(290px, 70%)" controls="light" bleed={48} className="relative">
            {steps.map((step, index) => (
              <StepCard key={step.title} step={step} index={index} />
            ))}
          </CardSlider>
        </div>
      </aside>

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="absolute right-4 top-[max(env(safe-area-inset-top),16px)] z-20 md:right-8 md:top-8">
          <ThemeToggle />
        </div>
        <Outlet />
      </div>
    </div>
  );
}

function StepCard({ step, index }: { step: Step; index: number }) {
  return (
    <article
      className={cn(
        "flex h-[clamp(200px,28vh,248px)] select-none flex-col justify-between rounded-[28px] p-6 transition-transform duration-300 hover:-translate-y-1",
        step.card,
      )}>
      <div className="flex flex-row items-start justify-between">
        <Spot tone={step.tone} shape={step.shape} size={64}>
          <step.icon size={26} strokeWidth={1.8} />
        </Spot>
        <span className="font-display text-[40px] leading-none opacity-30">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-[22px] leading-tight">{step.title}</h3>
        <p className="font-body text-[15px] leading-snug opacity-80">{step.text}</p>
      </div>
    </article>
  );
}

/** The same steps for phones, where the panel is hidden. */
export function AuthSteps({ className }: { className?: string }) {
  return (
    <CardSlider label="How Koffito works" slideWidth="80%" className={className}>
      {steps.map((step, index) => (
        <StepCard key={step.title} step={step} index={index} />
      ))}
    </CardSlider>
  );
}
