import { router } from "@/lib/router";
import { useEffect, useRef, useState } from "react";

import { AuthHero } from "@/components/auth/auth-hero";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { Screen } from "@/components/layout";
import { Button, Header, Input, Text } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { useSession } from "@/context/session";
import { auth } from "@/lib/api";
import { useLocalSearchParams } from "@/lib/router";
import { isValid, validateEmail, validateRequired } from "@/lib/validation";

export default function LoginPage() {
  const { signIn, verifyMfa } = useSession();
  const { oauth_error: oauthError } = useLocalSearchParams<{ oauth_error?: string }>();
  const toast = useToast();
  const passwordRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  // Set once the password was right on an account with two-factor sign-in.
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [google, setGoogle] = useState(false);

  useEffect(() => {
    void auth.oauthProviders().then((providers) => setGoogle(providers.includes("google")), () => {});
    // Google sign-in of a 2FA account comes back with the challenge in the fragment.
    const fromGoogle = new URLSearchParams(window.location.hash.slice(1)).get("mfa_token");
    if (fromGoogle) {
      setMfaToken(fromGoogle);
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!oauthError) return;
    toast.show({
      title: "Google sign-in didn't work",
      message:
        oauthError === "oauth_email_unverified"
          ? "Your Google email isn't verified yet."
          : "Please try again, or log in with your email.",
      variant: "error",
    });
  }, [oauthError, toast]);

  const handleCode = async () => {
    if (!mfaToken || code.trim().length < 6) return;
    setLoading(true);
    try {
      const { error } = await verifyMfa(mfaToken, code);
      if (error?.code === "invalid_token") setMfaToken(null);
      if (error) toast.show({ title: "Could not log in", message: error.message, variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const errors = {
    identifier: validateEmail(identifier),
    password: validateRequired(password, "Enter your password"),
  };

  const handleLogin = async () => {
    setSubmitted(true);
    if (!isValid(errors)) return;

    setLoading(true);
    try {
      const { error, mfaToken: challenge } = await signIn(identifier, password);
      if (challenge) {
        setMfaToken(challenge);
        return;
      }
      if (error?.code === "email_not_verified") {
        router.push({ pathname: "/check-email", params: { email: identifier.trim() } });
        return;
      }
      if (error) {
        toast.show({
          title: "Could not log in",
          message: error.message,
          variant: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (mfaToken) {
    return (
      <Screen
        header={<Header title="" onBack={() => setMfaToken(null)} />}
        contentClassName="gap-8 pt-4 md:justify-center md:pb-16">
        <AuthHero emoji="🔐" title="One more step" subtitle="Enter the 6-digit code from your authenticator app." />
        <Input
          label="Code"
          placeholder="123456"
          leftIcon="lock-closed-outline"
          inputMode="numeric"
          autoComplete="one-time-code"
          enterKeyHint="done"
          maxLength={6}
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
          onSubmitEditing={handleCode}
        />
        <Button title="Verify" size="lg" fullWidth loading={loading} disabled={code.length < 6} onClick={handleCode} />
      </Screen>
    );
  }

  return (
    <Screen
      header={<Header title="" onBack={router.canGoBack() ? router.back : undefined} />}
      contentClassName="gap-8 pt-4 md:justify-center md:pb-16">
      <AuthHero emoji="👋" title="Welcome back" subtitle="Your next coffee chat is waiting for you." />

      <div className="gap-4">
        <Input
          label="Email"
          placeholder="you@example.com"
          leftIcon="person-outline"
          autoCapitalize="none"
          autoCorrect="off"
          type="email" inputMode="email"
          autoComplete="username"
          enterKeyHint="next"
          value={identifier}
          onChangeText={setIdentifier}
          onSubmitEditing={() => passwordRef.current?.focus()}
          error={submitted ? errors.identifier : undefined}
        />
        <Input
          ref={passwordRef}
          label="Password"
          placeholder="Your password"
          leftIcon="lock-closed-outline"
          secureTextEntry
          autoComplete="current-password"
          enterKeyHint="done"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={handleLogin}
          error={submitted ? errors.password : undefined}
        />
        <button
          type="button"
          role="link"
          onClick={() => router.push({ pathname: "/forgot-password", params: { email: identifier.trim() } })}
          className="-mt-1 self-end px-1 py-1">
          <Text variant="label" tone="primary">
            Forgot password?
          </Text>
        </button>
      </div>

      <div className="gap-2">
        <Button title="Log in" size="lg" fullWidth loading={loading} onClick={handleLogin} />
        {google && (
          <Button
            title="Continue with Google"
            variant="outline"
            size="lg"
            fullWidth
            leftIcon="logo-google"
            onClick={auth.signInWithGoogle}
          />
        )}
        <AuthSwitchLink
          prompt="Don't have an account?"
          actionLabel="Register"
          onClick={() => router.replace("/register")}
        />
      </div>
    </Screen>
  );
}
