import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BriefReady — Scope-Lock Redliner & Dependency Auditor",
  description:
    "Turn vague client project requests into evidence-grounded briefs. Separates confirmed requirements from unclear wording and missing decisions without inventing assumptions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col selection:bg-[#7cddff]/40 selection:text-[#091520]">
        {children}
      </body>
    </html>
  );
}
