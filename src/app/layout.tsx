import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { preferencesScript } from "@/lib/preferences";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const sans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const description =
  "Arpit Agrawal — AI & software engineering graduate pursuing a Master of Artificial Intelligence in Business at SP Jain, Dubai. Projects in evidence-aware AI workflows, research assistants and full-stack commerce.";

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: "Arpit Agrawal — AI, data & software engineering",
    template: "%s — Arpit Agrawal",
  },
  description,
  authors: [{ name: "Arpit Agrawal" }],
  openGraph: {
    type: "website",
    title: "Arpit Agrawal — AI, data & software engineering",
    description,
    siteName: "Arpit Agrawal",
    locale: "en",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arpit Agrawal — AI, data & software engineering",
    description,
  },
  ...(siteUrl ? { alternates: { canonical: "/" } } : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b0d" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-motion="full"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
      </head>
      <body className="grid-paper min-h-dvh">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
