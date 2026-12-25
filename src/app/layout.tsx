import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { pageMetadata } from "@/lib/page-metadata";
import { site } from "@/lib/site";
import "./globals.css";

// Fonts are downloaded at build time and served with the site, so no request goes to Google at run time.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-code" });

const TITLE = `${site.name} | ${site.headline}`;
const DESCRIPTION = `Projects by ${site.name}, shown as a graph of their security, performance and system design.`;

// LINK PREVIEWS
// Chat apps and social media read the Open Graph and Twitter tags to show a shared link as a card. Their image
// comes from `opengraph-image.tsx`. A preview image needs a full address, so the site's public address is read
// from the `SITE_URL` setting when the site is built. Without it the address falls back to the local one, which
// is fine for development but not for a deployed site.
export const metadata: Metadata = {
  metadataBase: siteUrl(),
  ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/" }),
};

// The `data-scroll-behavior` attribute makes a move to another page start at its top at once. Without it, the smooth
// scrolling set in `globals.css` would glide the new page up from where the last one was scrolled to.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${mono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}

function siteUrl(): URL | undefined {
  const address = process.env.SITE_URL;
  return address ? new URL(address) : undefined;
}
