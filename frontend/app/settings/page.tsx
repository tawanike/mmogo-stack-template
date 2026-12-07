import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bell, KeyRound, Shield, User, UserCog } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AccountSettings } from "@/components/features/settings/account-settings";
import { ProfileSettings } from "@/components/features/settings/profile-settings";
import { NotificationSettings } from "@/components/features/settings/notification-settings";
import { TwoFactorSettings } from "@/components/features/settings/two-factor-settings";
import { PasskeySettings } from "@/components/features/settings/passkey-settings";

export const metadata: Metadata = {
  title: "Settings | Lookout",
};

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Home
            </Link>
            <span className="text-muted-foreground">/</span>
            <h1 className="text-lg font-semibold">Settings</h1>
          </div>
          <Link
            href="/auth/sign-in"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <Tabs defaultValue="account" className="flex flex-col gap-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
            <TabsTrigger value="account" className="gap-1.5">
              <UserCog className="size-4" />
              Account
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-1.5">
              <User className="size-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-1.5">
              <Bell className="size-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="2fa" className="gap-1.5">
              <Shield className="size-4" />
              2FA
            </TabsTrigger>
            <TabsTrigger value="passkeys" className="gap-1.5">
              <KeyRound className="size-4" />
              Passkeys
            </TabsTrigger>
          </TabsList>

          <TabsContent value="account">
            <AccountSettings />
          </TabsContent>
          <TabsContent value="profile">
            <ProfileSettings />
          </TabsContent>
          <TabsContent value="notifications">
            <NotificationSettings />
          </TabsContent>
          <TabsContent value="2fa">
            <TwoFactorSettings />
          </TabsContent>
          <TabsContent value="passkeys">
            <PasskeySettings />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
