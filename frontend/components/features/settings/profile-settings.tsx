"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { profileSchema } from "@/types/account";
import { apiFetch } from "@/lib/api-client";
import { createClient } from "@/lib/supabase/client";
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

export function ProfileSettings() {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setStatusMessage(null);
    setErrorMessage(null);

    const parsed = profileSchema.safeParse({ displayName, bio, avatarUrl });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        await apiFetch("/account/profile", {
          method: "PUT",
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({
            display_name: parsed.data.displayName,
            bio: parsed.data.bio || null,
            avatar_url: parsed.data.avatarUrl || null,
          }),
        });
      } else {
        await supabase.auth.updateUser({
          data: {
            full_name: parsed.data.displayName,
            bio: parsed.data.bio || null,
            avatar_url: parsed.data.avatarUrl || null,
          },
        });
      }

      setStatusMessage("Profile saved.");
    } catch {
      setErrorMessage("Could not save profile. Check your connection.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle>User Profile</CardTitle>
        <CardDescription>
          Manage your public display name, bio, and avatar URL.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSave} noValidate>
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
          <div className="flex flex-col gap-2">
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              placeholder="Jane Doe"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.displayName)}
              data-invalid={fieldErrors.displayName ? "true" : undefined}
              disabled={isSaving}
            />
            {fieldErrors.displayName ? (
              <p className="text-xs text-destructive">
                {fieldErrors.displayName}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="bio">Bio</Label>
            <Input
              id="bio"
              placeholder="A short bio about yourself"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              aria-invalid={Boolean(fieldErrors.bio)}
              data-invalid={fieldErrors.bio ? "true" : undefined}
              disabled={isSaving}
            />
            {fieldErrors.bio ? (
              <p className="text-xs text-destructive">{fieldErrors.bio}</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="avatar-url">Avatar URL</Label>
            <Input
              id="avatar-url"
              type="url"
              placeholder="https://example.com/avatar.png"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              aria-invalid={Boolean(fieldErrors.avatarUrl)}
              data-invalid={fieldErrors.avatarUrl ? "true" : undefined}
              disabled={isSaving}
            />
            {fieldErrors.avatarUrl ? (
              <p className="text-xs text-destructive">
                {fieldErrors.avatarUrl}
              </p>
            ) : null}
          </div>
        </CardContent>
        <CardFooter className="pt-4">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
            Save profile
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
