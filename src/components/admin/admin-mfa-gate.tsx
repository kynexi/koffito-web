import { useState } from "react";

import { AuthHero } from "@/components/auth/auth-hero";
import { Screen } from "@/components/layout";
import { Button, Header, Input, Text } from "@/components/ui";
import { useSession } from "@/context/session";
import { useAction } from "@/hooks/use-action";
import { auth } from "@/lib/api";
import { goBack } from "@/lib/navigation";

type Props = {
  /** `mfa_setup_required`: 2FA is off. `mfa_required`: on, but this sign-in skipped it. */
  reason: "mfa_setup_required" | "mfa_required";
  onVerified: () => void;
};

/** Admin tools need a sign-in with an authenticator code; this sets it up or asks to re-login. */
export function AdminMfaGate({ reason, onVerified }: Props) {
  const { signOut } = useSession();
  const run = useAction();
  const [setup, setSetup] = useState<{ secret: string; otpauth_uri: string } | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const start = () => run(async () => setSetup(await auth.mfaSetup()), "Could not start setup");

  const enable = async () => {
    setLoading(true);
    const ok = await run(() => auth.mfaEnable(code.trim()), "Could not turn on two-factor sign-in");
    setLoading(false);
    if (ok) onVerified();
  };

  if (reason === "mfa_required") {
    return (
      <Screen header={<Header title="Admin" onBack={goBack} />} contentClassName="flex-1 justify-center gap-8">
        <AuthHero
          emoji="🔐"
          title="Log in with your code"
          subtitle="Admin tools need a sign-in with your authenticator code. Log out and back in to continue."
        />
        <Button title="Log out" size="lg" fullWidth onClick={() => void signOut()} />
      </Screen>
    );
  }

  return (
    <Screen header={<Header title="Admin" onBack={goBack} />} contentClassName="gap-6 pt-4">
      <AuthHero
        emoji="🛡️"
        title="Turn on two-factor sign-in"
        subtitle="Admins sign in with a password and a code from an authenticator app (Google Authenticator, 1Password, Authy…)."
      />
      {!setup ? (
        <Button title="Set it up" size="lg" fullWidth onClick={() => void start()} />
      ) : (
        <div className="gap-4">
          <Text tone="muted">
            In your authenticator app, add an account with this key (or open the link on your phone):
          </Text>
          <Text variant="label" className="select-all break-all font-mono">
            {setup.secret.replace(/(.{4})/g, "$1 ").trim()}
          </Text>
          <a href={setup.otpauth_uri} className="self-start">
            <Text variant="label" tone="primary">
              Open in authenticator app
            </Text>
          </a>
          <Input
            label="6-digit code from the app"
            placeholder="123456"
            leftIcon="lock-closed-outline"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
            onSubmitEditing={enable}
          />
          <Button title="Turn on" size="lg" fullWidth loading={loading} disabled={code.length < 6} onClick={enable} />
        </div>
      )}
    </Screen>
  );
}
