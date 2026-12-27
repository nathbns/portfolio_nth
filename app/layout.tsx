import type { Metadata, Viewport } from "next";
import { Geist_Mono, STIX_Two_Text } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const stix = STIX_Two_Text({ variable: "--font-stix", subsets: ["latin"], weight: ["400", "500"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#050505", colorScheme: "dark" };

// Before the first paint: the moon makes itself only at the top of the home page.
const INTRO = `if (location.pathname === "/" && !location.hash && self.WebGL2RenderingContext && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.dataset.intro = "run"`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${stix.variable} ${geistMono.variable}`}>
      <body className="font-serif antialiased">
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
        {/* The light of the moon stops at the edge of the window. */}
        <div className="overflow-x-clip">{children}</div>
      </body>
    </html>
  );
}
