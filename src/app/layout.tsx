import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://briefready-seven-gules.vercel.app"),
  title: "BriefReady — Scope-Lock SOW Auditor",
  description:
    "Turn vague client project requests into evidence-grounded, quote-ready SOWs. Separates confirmed requirements from unclear wording and missing decisions without inventing assumptions.",
  openGraph: {
    title: "BriefReady — Every client brief, locked before work.",
    description:
      "Evidence-grounded brief auditor: exact-quote confirmed specs, flagged buzzwords, SHA-256 SOW locks, and Linear/Jira/Notion/PDF export.",
    url: "https://briefready-seven-gules.vercel.app",
    siteName: "BriefReady",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BriefReady — Every client brief, locked before work.",
    description:
      "Turn vague client requests into quote-ready, SHA-256 locked SOWs.",
  },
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
