import { useEffect, useState } from "react";

import { Button, Text } from "@/components/ui";
import { auth } from "@/lib/api";

/** "or" divider + "Continue with Google". Renders nothing until the backend says Google is configured. */
export function GoogleSignIn({ label = "Continue with Google" }: { label?: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let live = true;
    auth.oauthProviders().then(
      (providers) => live && setEnabled(providers.includes("google")),
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div aria-hidden className="my-1 flex !flex-row items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <Text variant="caption" tone="muted">
          or
        </Text>
        <span className="h-px flex-1 bg-border" />
      </div>
      <Button title={label} variant="outline" size="lg" fullWidth leftIcon="logo-google" onClick={auth.signInWithGoogle} />
    </>
  );
}
