import { Outlet } from "react-router";

const steps = [
  { emoji: "✨", text: "Tell us what you like talking about." },
  { emoji: "📅", text: "Join a coffee talk on a day that suits you." },
  { emoji: "🔓", text: "We reveal the café 24 hours before you meet." },
];

/**
 * Signed-out pages. Phones get the app's own full-screen layout; wider screens put the form
 * next to a warm panel that says what Koffito is, instead of a phone column in an empty window.
 */
export function AuthLayout() {
  return (
    <div className="flex h-svh min-h-0 w-full">
      <aside className="hidden w-[44%] max-w-2xl shrink-0 p-4 md:flex">
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[32px] bg-secondary p-10 text-on-secondary lg:p-14">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-surface/70 text-2xl">☕</span>
            <span className="font-heading text-2xl">Koffito</span>
          </div>

          <div className="flex flex-col gap-8">
            <h2 className="max-w-md font-heading text-4xl leading-tight lg:text-5xl lg:leading-[1.1]">
              Meet someone new over a good cup of coffee.
            </h2>
            <ol className="flex max-w-sm flex-col gap-4">
              {steps.map((step) => (
                <li key={step.text} className="flex items-center gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface/70 text-lg">
                    {step.emoji}
                  </span>
                  <span className="font-body-medium text-base">{step.text}</span>
                </li>
              ))}
            </ol>
          </div>

          <p className="font-body text-sm opacity-80">Small groups, real cafés, no swiping.</p>

          {/* One large, quiet cup in the corner: the brand mark, not decoration on every card. */}
          <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-10 select-none text-[220px] leading-none opacity-15">
            ☕
          </span>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}
