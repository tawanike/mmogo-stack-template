"use client";

import { useEffect, useState } from "react";
import { Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface TotpFactor {
  id: string;
  friendly_name?: string;
  status: string;
}

export function TwoFactorSettings() {
  const [factors, setFactors] = useState<TotpFactor[]>([]);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [qrCodeSvg, setQrCodeSvg] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function refreshFactors() {
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.mfa.listFactors();
      if (data?.totp) {
        setFactors(data.totp);
      }
    } catch {
      // Ignore when unauthenticated in local preview.
    }
  }

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.auth.mfa
      .listFactors()
      .then(({ data }) => {
        if (active && data?.totp) {
          setFactors(data.totp);
        }
      })
      .catch(() => {
        // Ignore when unauthenticated in local preview.
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleEnroll() {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Lookout Authenticator",
      });
      if (error || !data) {
        setErrorMessage(error?.message ?? "Unable to start 2FA enrollment.");
        return;
      }
      setPendingFactorId(data.id);
      setQrCodeSvg(data.totp.qr_code);
      setSecret(data.totp.secret);
    } catch {
      setErrorMessage("Sign in with Supabase to enroll two-factor auth.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingFactorId || verifyCode.trim().length < 6) {
      setErrorMessage("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const supabase = createClient();
      const { data: challengeData, error: challengeError } =
        await supabase.auth.mfa.challenge({ factorId: pendingFactorId });
      if (challengeError || !challengeData) {
        setErrorMessage(challengeError?.message ?? "MFA challenge failed.");
        return;
      }

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: pendingFactorId,
        challengeId: challengeData.id,
        code: verifyCode.trim(),
      });
      if (verifyError) {
        setErrorMessage(verifyError.message);
        return;
      }

      setPendingFactorId(null);
      setQrCodeSvg(null);
      setSecret(null);
      setVerifyCode("");
      setStatusMessage("Two-factor authentication is now enabled.");
      await refreshFactors();
    } catch {
      setErrorMessage("Unable to verify authenticator code.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUnenroll(factorId: string) {
    setIsLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setStatusMessage("Two-factor factor removed.");
      await refreshFactors();
    } catch {
      setErrorMessage("Unable to remove 2FA factor.");
    } finally {
      setIsLoading(false);
    }
  }

  const verifiedFactors = factors.filter((f) => f.status === "verified");

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>Two-Factor Authentication (2FA)</CardTitle>
          <CardDescription>
            Protect your account with a TOTP authenticator app (Google
            Authenticator, 1Password, Authy).
          </CardDescription>
        </div>
        <Badge variant={verifiedFactors.length > 0 ? "default" : "secondary"}>
          {verifiedFactors.length > 0 ? "Enabled" : "Not Enabled"}
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {statusMessage ? (
          <Alert>
            <AlertDescription>{statusMessage}</AlertDescription>
          </Alert>
        ) : null}
        {errorMessage ? (
          <Alert variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}

        {verifiedFactors.map((factor) => (
          <div
            key={factor.id}
            className="flex items-center justify-between gap-4 rounded-md border border-border p-3"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-5 text-primary" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">
                  {factor.friendly_name ?? "Authenticator App"}
                </span>
                <span className="text-xs text-muted-foreground">
                  TOTP Verified
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              disabled={isLoading}
              onClick={() => handleUnenroll(factor.id)}
            >
              <ShieldOff className="size-4" />
              Disable
            </Button>
          </div>
        ))}

        {pendingFactorId && qrCodeSvg ? (
          <form
            onSubmit={handleVerify}
            className="flex flex-col gap-4 rounded-md border border-border p-4"
          >
            <p className="text-sm font-medium">
              Scan this QR code with your authenticator app:
            </p>
            <div
              className="w-fit rounded-md bg-white p-3"
              dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
            />
            {secret ? (
              <p className="text-xs text-muted-foreground">
                Manual secret: <code className="font-mono">{secret}</code>
              </p>
            ) : null}
            <div className="flex flex-col gap-2">
              <Label htmlFor="mfa-verify-code">Verification Code</Label>
              <Input
                id="mfa-verify-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
                Verify & Enable
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setPendingFactorId(null);
                  setQrCodeSvg(null);
                  setSecret(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div>
            <Button type="button" onClick={handleEnroll} disabled={isLoading}>
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
              Set up Authenticator App
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
