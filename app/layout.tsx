import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DiateryTracker — AI Dietary Decision Assistant",
  description: "Tell us what you ate. We'll tell you what to eat next.",
  manifest: "/manifest.json",
  themeColor: "#080C09",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
