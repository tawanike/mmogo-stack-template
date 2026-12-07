import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 py-12 text-foreground">
      <Link
        href="/"
        className="text-lg font-semibold tracking-tight text-foreground"
      >
        Lookout
      </Link>
      {children}
    </div>
  );
}
