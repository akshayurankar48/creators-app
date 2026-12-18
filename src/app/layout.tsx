import type { Metadata, Viewport } from "next";
import { DM_Sans, Figtree, Geist, Inter, Manrope, Urbanist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter-family", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope-family", subsets: ["latin"], weight: ["600"] });
// Website font picker options (3g)
const figtree = Figtree({ variable: "--font-figtree-family", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dmsans-family", subsets: ["latin"] });
const urbanist = Urbanist({ variable: "--font-urbanist-family", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3100"),
  ),
  title: { default: "Creators.app", template: "%s · Creators.app" },
  description: "Sign in, set up your creator page, and manage 1:1 call bookings from fans and brands.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${manrope.variable} ${figtree.variable} ${dmSans.variable} ${urbanist.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
