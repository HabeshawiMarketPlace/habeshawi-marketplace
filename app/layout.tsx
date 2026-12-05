import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Set NEXT_PUBLIC_SITE_URL in Vercel to your real domain.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://habeshawimarketplace.com";

const description =
  "Find rentals, jobs, local businesses, and services in the Ethiopian and Eritrean community across DC, Maryland, and Virginia.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Habeshawi Marketplace",
    template: "%s | Habeshawi Marketplace",
  },
  description,
  applicationName: "Habeshawi Marketplace",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Habeshawi Marketplace",
    title: "Habeshawi Marketplace",
    description,
    url: "/",
    locale: "en_US",
    // Add app/opengraph-image.png (1200x630) and Next.js will use it automatically.
  },
  twitter: {
    card: "summary_large_image",
    title: "Habeshawi Marketplace",
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-neutral-900">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}