import type { Metadata } from "next";
import { SignInForm } from "@/components/features/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in | Lookout",
};

export default function SignInPage() {
  return <SignInForm />;
}
