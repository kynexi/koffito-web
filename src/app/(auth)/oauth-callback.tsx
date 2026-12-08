import { useEffect, useRef, useState } from "react";

import { AuthHero } from "@/components/auth/auth-hero";
import { Screen } from "@/components/layout";
import { Button, Skeleton } from "@/components/ui";
import { useSession } from "@/context/session";
import { router } from "@/lib/router";

/** Google sent the browser back here with the refresh cookie set; pick up the session. */
export default function OAuthCallbackPage() {
  const { completeOAuth } = useSession();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // Refresh tokens rotate, so never refresh twice (React StrictMode runs effects twice).
    if (started.current) return;
    started.current = true;
    completeOAuth().then(({ error }) => (error ? setFailed(true) : router.replace("/")));
  }, [completeOAuth]);

  if (!failed) {
    return (
      <Screen contentClassName="flex-1 items-center justify-center gap-4">
        <span role="status" className="sr-only">
          Signing you in…
        </span>
        <Skeleton shape="circle" width={80} />
        <Skeleton width={220} height={28} />
      </Screen>
    );
  }
  return (
    <Screen contentClassName="flex-1 justify-center gap-8">
      <AuthHero emoji="🫗" title="Sign-in didn't finish" subtitle="Please try again." />
      <Button title="Go to log in" size="lg" fullWidth onClick={() => router.replace("/login")} />
    </Screen>
  );
}
