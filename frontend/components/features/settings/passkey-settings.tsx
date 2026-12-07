"use client";

import { useState } from "react";
import { KeyRound, Loader2, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { createClient } from "@/lib/supabase/client";
import type { PasskeyItem } from "@/types/account";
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

export function PasskeySettings() {
  const [passkeys, setPasskeys] = useState<PasskeyItem[]>([]);
  const [passkeyName, setPasskeyName] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  async function handleRegisterPasskey(e: React.FormEvent) {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    if (typeof window === "undefined" || !window.PublicKeyCredential) {
      setErrorMessage("WebAuthn passkeys are not supported in this browser.");
      return;
    }

    const label = passkeyName.trim() || "This device";
    setIsRegistering(true);
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const userIdBytes = new Uint8Array(16);
      window.crypto.getRandomValues(userIdBytes);

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "Lookout", id: window.location.hostname },
          user: {
            id: userIdBytes,
            name: "user@lookout.local",
            displayName: "Lookout User",
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 },
          ],
          authenticatorSelection: {
            residentKey: "preferred",
            userVerification: "preferred",
          },
          timeout: 60000,
        },
      })) as PublicKeyCredential | null;

      if (!credential) {
        setErrorMessage("Passkey creation was cancelled.");
        return;
      }

      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      let createdItem: PasskeyItem = {
        id: crypto.randomUUID(),
        credentialId: credential.id,
        name: label,
        createdAt: new Date().toISOString(),
      };

      if (session?.access_token) {
        const res = await apiFetch<{
          id: string;
          credential_id: string;
          name: string;
          created_at: string;
        }>("/account/passkeys", {
          method: "POST",
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({
            credential_id: credential.id,
            name: label,
          }),
        });
        createdItem = {
          id: res.id,
          credentialId: res.credential_id,
          name: res.name,
          createdAt: res.created_at,
        };
      }

      setPasskeys((prev) => [createdItem, ...prev]);
      setPasskeyName("");
      setStatusMessage(`Passkey "${label}" registered.`);
    } catch {
      setErrorMessage("Passkey registration was cancelled or failed.");
    } finally {
      setIsRegistering(false);
    }
  }

  async function handleRemovePasskey(id: string) {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        await apiFetch(`/account/passkeys/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
      }
      setPasskeys((prev) => prev.filter((item) => item.id !== id));
      setStatusMessage("Passkey removed.");
    } catch {
      setErrorMessage("Unable to remove passkey.");
    }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle>Passkeys</CardTitle>
        <CardDescription>
          Sign in faster and more securely with Touch ID, Face ID, Windows
          Hello, or a hardware security key.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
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

        <form
          onSubmit={handleRegisterPasskey}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="passkey-name">Passkey Label</Label>
            <Input
              id="passkey-name"
              placeholder="e.g. MacBook Touch ID"
              value={passkeyName}
              onChange={(e) => setPasskeyName(e.target.value)}
              disabled={isRegistering}
            />
          </div>
          <Button type="submit" className="gap-2" disabled={isRegistering}>
            {isRegistering ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            Add Passkey
          </Button>
        </form>

        {passkeys.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No passkeys registered yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {passkeys.map((pk) => (
              <div
                key={pk.id}
                className="flex items-center justify-between gap-4 rounded-md border border-border p-3"
              >
                <div className="flex items-center gap-3">
                  <KeyRound className="size-4 text-primary" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{pk.name}</span>
                    <span className="text-xs text-muted-foreground">
                      Added {new Date(pk.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-destructive"
                  onClick={() => handleRemovePasskey(pk.id)}
                >
                  <Trash2 className="size-4" />
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
