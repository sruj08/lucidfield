import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Plus_Jakarta_Sans } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans-fallback",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://lucidfield.duckdns.org"),
  title: "LucidField — Neuro-Symbolic 3D Scientific Concept Studio",
  description:
    "Turn any undergraduate STEM equation, slide, or university syllabus URL into a verified, touchable 3D studio in under 1.2 seconds.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "LucidField — Neuro-Symbolic 3D Scientific Concept Studio",
    description:
      "Step inside any STEM equation. Post-hoc verified 3D math, stereo sonification, and calm multisensory pacing.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "LucidField 3D STEM Studio" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LucidField — Neuro-Symbolic 3D Scientific Concept Studio",
    description: "Turn any undergraduate STEM concept into a verified, touchable 3D studio.",
    images: ["/twitter-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${atkinson.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@8..144,300..600&display=swap"
        />
      </head>
      <body className="bg-[#faf9f9] text-[#1f1f1f]">
        {/* HeroUI v3 requires NO <HeroUIProvider> */}
        {children}
      </body>
    </html>
  );
}
