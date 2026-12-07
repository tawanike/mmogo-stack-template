"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/use-auth-store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

const signInSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export function SignInForm() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (
        aalData?.nextLevel === "aal2" &&
        aalData.currentLevel !== aalData.nextLevel
      ) {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const verifiedTotp = factors?.totp.find(
          (factor) => factor.status === "verified",
        );
        if (verifiedTotp) {
          setMfaFactorId(verifiedTotp.id);
          return;
        }
      }

      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email ?? null,
          fullName: data.user.user_metadata?.full_name ?? null,
        });
      }
      router.push("/settings");
      router.refresh();
    } catch {
      setErrorMessage("Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleMfaVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaFactorId || totpCode.trim().length < 6) {
      setErrorMessage("Enter your 6-digit authenticator code.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const supabase = createClient();
      const { data: challengeData, error: challengeError } =
        await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (challengeError || !challengeData) {
        setErrorMessage(challengeError?.message ?? "MFA challenge failed.");
        return;
      }

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challengeData.id,
        code: totpCode.trim(),
      });
      if (verifyError) {
        setErrorMessage(verifyError.message);
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        setUser({
          id: userData.user.id,
          email: userData.user.email ?? null,
          fullName: userData.user.user_metadata?.full_name ?? null,
        });
      }
      router.push("/settings");
      router.refresh();
    } catch {
      setErrorMessage("MFA verification failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handlePasskeySignIn() {
    setErrorMessage(null);
    if (typeof window === "undefined" || !window.PublicKeyCredential) {
      setErrorMessage("Passkeys are not supported in this browser.");
      return;
    }
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      await navigator.credentials.get({
        publicKey: {
          challenge,
          timeout: 60000,
          userVerification: "preferred",
        },
      });
      router.push("/settings");
    } catch {
      setErrorMessage(
        "Passkey prompt was cancelled or no passkey was found for this origin.",
      );
    }
  }

  if (mfaFactorId) {
    return (
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="gap-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" />
            <CardTitle className="text-xl">Two-Factor Verification</CardTitle>
          </div>
          <CardDescription>
            Enter the 6-digit code from your authenticator app to finish signing
            in.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleMfaVerify}>
          <CardContent className="flex flex-col gap-4">
            {errorMessage ? (
              <Alert variant="destructive">
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            ) : null}
            <div className="flex flex-col gap-2">
              <Label htmlFor="totp-code">Authenticator Code</Label>
              <Input
                id="totp-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123456"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                disabled={isSubmitting}
                data-disabled={isSubmitting ? "true" : undefined}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 pt-2">
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
              data-disabled={isSubmitting ? "true" : undefined}
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              Verify & Sign In
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setMfaFactorId(null)}
            >
              Back to Sign In
            </Button>
          </CardFooter>
        </form>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md border-border bg-card">
      <CardHeader className="gap-1">
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>
          Enter your credentials to access your account.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSignIn} noValidate>
        <CardContent className="flex flex-col gap-4">
          {errorMessage ? (
            <Alert variant="destructive">
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          ) : null}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              data-invalid={fieldErrors.email ? "true" : undefined}
              disabled={isSubmitting}
              data-disabled={isSubmitting ? "true" : undefined}
            />
            {fieldErrors.email ? (
              <p className="text-xs text-destructive">{fieldErrors.email}</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              data-invalid={fieldErrors.password ? "true" : undefined}
              disabled={isSubmitting}
              data-disabled={isSubmitting ? "true" : undefined}
            />
            {fieldErrors.password ? (
              <p className="text-xs text-destructive">{fieldErrors.password}</p>
            ) : null}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 pt-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
            data-disabled={isSubmitting ? "true" : undefined}
          >
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
            Sign in
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            onClick={handlePasskeySignIn}
            disabled={isSubmitting}
          >
            <KeyRound className="size-4" />
            Sign in with Passkey
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/sign-up"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Sign up
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
