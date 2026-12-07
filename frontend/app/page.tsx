import Link from "next/link";
import { ArrowRight, Lock, Settings, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 py-16 text-foreground">
      <div className="flex max-w-xl flex-col items-center gap-3 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Lookout</h1>
        <p className="text-base text-muted-foreground">
          Fullstack starter built on the MMOGO Stack — FastAPI, SQLAlchemy 2.0,
          Supabase, Next.js, TailwindCSS, shadcn/ui, and Zustand.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/auth/sign-in"
            className={buttonVariants({ className: "gap-2" })}
          >
            Sign in
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/auth/sign-up"
            className={buttonVariants({ variant: "outline" })}
          >
            Create account
          </Link>
          <Link
            href="/settings"
            className={buttonVariants({ variant: "ghost", className: "gap-2" })}
          >
            <Settings className="size-4" />
            Settings
          </Link>
        </div>
      </div>

      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-primary" />
              <CardTitle className="text-base">Authentication Flows</CardTitle>
            </div>
            <CardDescription>
              Ready-to-use sign in, sign up, and forgot/reset password pages.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 text-sm">
            <Link
              href="/auth/sign-in"
              className="text-primary underline-offset-4 hover:underline"
            >
              /auth/sign-in
            </Link>
            <Link
              href="/auth/sign-up"
              className="text-primary underline-offset-4 hover:underline"
            >
              /auth/sign-up
            </Link>
            <Link
              href="/auth/forgot-password"
              className="text-primary underline-offset-4 hover:underline"
            >
              /auth/forgot-password
            </Link>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" />
              <CardTitle className="text-base">
                Account & Security Settings
              </CardTitle>
            </div>
            <CardDescription>
              Manage profile, notifications, TOTP 2FA, and WebAuthn passkeys.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm">
            <Link
              href="/settings"
              className="text-primary underline-offset-4 hover:underline"
            >
              /settings
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
