import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LandingNavbar } from "@/components/layout/landing-navbar";
import { LandingFooter } from "@/components/layout/landing-footer";
import { Providers } from "./providers";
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
  metadataBase: new URL("https://syncbyte.dev"),
  title: {
    default: "SyncByte",
    template: "%s | SyncByte",
  },
  description:
    "SyncByte keeps your team, data, and services in perfect alignment with real-time sync, instant collaboration, and zero-config setup.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <LandingNavbar />
          {children}
          <LandingFooter />
        </Providers>
      </body>
    </html>
  );
}
