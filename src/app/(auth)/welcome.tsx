import { useEffect } from "react";

import { AuthSteps } from "@/components/auth/auth-layout";
import { CoffeeTalkIllustration } from "@/components/brand/coffee-talk-illustration";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui";
import { router } from "@/lib/router";

export default function WelcomePage() {
  useEffect(() => {
    document.title = "Welcome to Koffito";
  }, []);

  return (
    <main
      id="main"
      tabIndex={-1}
      data-rn=""
      className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto outline-none">
      <div className="mx-auto flex min-h-full w-full max-w-[720px] flex-col justify-between gap-8 px-6 pb-[max(env(safe-area-inset-bottom),24px)] pt-[max(env(safe-area-inset-top),20px)] md:px-12 md:pb-12 md:pt-8">
        {/* Phones don't have the side panel, so the logo lives here instead. */}
        <Logo size={38} className="text-foreground md:invisible" />

        <div className="flex flex-col items-center gap-6 md:items-end md:gap-5">
          <CoffeeTalkIllustration className="w-full max-w-[340px] animate-in fade-in zoom-in-95 duration-500 md:w-[min(440px,48vh)] md:max-w-none" />

          <h1 className="flex flex-col items-center text-center font-display text-foreground animate-in fade-in slide-in-from-bottom-4 duration-500 md:items-end md:text-right">
            <span className="text-[40px] leading-none md:text-[clamp(40px,6.5vh,60px)]">Welcome to</span>
            <span className="text-[84px] leading-[0.95] text-primary md:text-[clamp(88px,15vh,140px)]">Koffito</span>
          </h1>
          <p className="max-w-md text-center font-body text-lg leading-relaxed text-muted md:text-right md:text-xl">
            Coffee with people you haven't met yet, at cafés worth finding.
          </p>
        </div>

        <AuthSteps className="md:hidden" />

        <div className="flex flex-col gap-3 md:flex-row-reverse md:items-center md:justify-start">
          <Button title="Get started" size="lg" rightIcon="arrow-forward" onClick={() => router.push("/register")} className="md:min-w-[220px]" fullWidth />
          <Button title="I already have an account" variant="ghost" size="lg" onClick={() => router.push("/login")} fullWidth />
        </div>
      </div>
    </main>
  );
}
