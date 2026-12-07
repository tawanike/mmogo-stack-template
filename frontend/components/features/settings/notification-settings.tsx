"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { createClient } from "@/lib/supabase/client";
import type { NotificationPreferences } from "@/types/account";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function NotificationSettings() {
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    emailNotifications: true,
    securityAlerts: true,
    productUpdates: false,
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    setStatusMessage(null);
    setErrorMessage(null);
    setIsSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        await apiFetch("/account/notifications", {
          method: "PUT",
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({
            email_notifications: prefs.emailNotifications,
            security_alerts: prefs.securityAlerts,
            product_updates: prefs.productUpdates,
          }),
        });
      }
      setStatusMessage("Notification preferences saved.");
    } catch {
      setErrorMessage("Failed to update notification preferences.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          Choose which emails and security alerts you want to receive.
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

        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="email-notifications">Email Notifications</Label>
            <p className="text-xs text-muted-foreground">
              Receive activity summaries and account updates by email.
            </p>
          </div>
          <Switch
            id="email-notifications"
            checked={prefs.emailNotifications}
            onCheckedChange={(checked) =>
              setPrefs((prev) => ({ ...prev, emailNotifications: checked }))
            }
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="security-alerts">Security Alerts</Label>
            <p className="text-xs text-muted-foreground">
              Get notified on new sign-ins, password changes, and 2FA events.
            </p>
          </div>
          <Switch
            id="security-alerts"
            checked={prefs.securityAlerts}
            onCheckedChange={(checked) =>
              setPrefs((prev) => ({ ...prev, securityAlerts: checked }))
            }
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="product-updates">Product Updates</Label>
            <p className="text-xs text-muted-foreground">
              Occasional release notes and new feature announcements.
            </p>
          </div>
          <Switch
            id="product-updates"
            checked={prefs.productUpdates}
            onCheckedChange={(checked) =>
              setPrefs((prev) => ({ ...prev, productUpdates: checked }))
            }
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button type="button" onClick={handleSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
          Save preferences
        </Button>
      </CardFooter>
    </Card>
  );
}
