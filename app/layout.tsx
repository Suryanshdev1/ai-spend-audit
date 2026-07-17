import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Spend Audit — Cut Your AI Tool Costs by 30%",
  description:
    "Free AI spend audit for startups. Analyze your Cursor, GitHub Copilot, Claude, ChatGPT Enterprise, and Gemini subscriptions. Get instant recommendations to reduce monthly AI spend.",
  keywords: [
    "AI spend audit",
    "AI tool optimization",
    "Cursor pricing",
    "GitHub Copilot cost",
    "Claude pricing",
    "ChatGPT business",
    "startup AI tools",
    "reduce AI spend",
  ],
  authors: [{ name: "AI Spend Audit" }],
  creator: "AI Spend Audit",
  metadataBase: new URL("https://aispendaudit.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "AI Spend Audit",
    title: "AI Spend Audit — Cut Your AI Tool Costs by 30%",
    description:
      "Free instant audit of your AI subscriptions. Find savings on Cursor, Copilot, Claude, ChatGPT, and more.",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "AI Spend Audit",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Spend Audit — Cut Your AI Tool Costs by 30%",
    description:
      "Free instant audit of your AI subscriptions. Find savings on Cursor, Copilot, Claude, ChatGPT, and more.",
    images: ["/api/og"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
