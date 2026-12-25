import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#05070f",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "NOVA·12 — KSEEB Class 12 Exam Prep Hub",
  description:
    "Futuristic exam prep hub for Karnataka State Board (KSEEB) Class 12 — Model Question Papers, Previous Year Questions, Focus Timer and Study Stats.",
  applicationName: "NOVA·12",
  manifest: "/manifest.webmanifest",
  keywords: [
    "KSEEB",
    "Class 12",
    "PUC 2nd Year",
    "Model Question Papers",
    "Previous Year Questions",
    "Karnataka Board",
    "Exam Preparation",
  ],
  authors: [{ name: "NOVA·12" }],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#05070f] text-slate-200`}
      >
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
