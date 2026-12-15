import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://lucidfield.duckdns.org";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "LucidField",
  description:
    "Turn any undergraduate STEM equation, slide, or university syllabus URL into a post-hoc verified, touchable 3D studio in under 1.2 seconds.",
  keywords: [
    "LucidField",
    "Ryze Hacks 2026",
    "neuro-symbolic AI",
    "3D STEM visualization",
    "Calculus III",
    "Linear Algebra",
    "Electromagnetism",
    "Organic Chemistry chirality",
    "WebGL2",
    "accessible STEM education",
    "WebAudio sonification",
  ],
  authors: [
    { name: "sruj08", url: "https://github.com/sruj08" },
    { name: "harshadd-ops", url: "https://github.com/harshadd-ops" },
    { name: "mridulbansal4", url: "https://github.com/mridulbansal4" },
  ],
  alternates: {
    canonical: "/",
    types: {
      "text/plain": "/llms.txt",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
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
    url: APP_URL,
    siteName: "LucidField",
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

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "LucidField",
  alternateName: "LucidField Neuro-Symbolic 3D Scientific Concept Compiler",
  url: APP_URL,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any (WebGL2 Browser — Chrome, Mozilla Firefox, Safari)",
  isAccessibleForFree: true,
  inLanguage: ["en", "hi", "ar", "es", "zh", "fr"],
  description:
    "Neuro-symbolic 3D scientific concept compiler and calm multisensory studio for Calculus III, Linear Algebra, Electromagnetism, Waves & Signals, and Organic Chemistry, verified post-hoc by deterministic mathematical invariants.",
  softwareVersion: "0.1.0",
  codeRepository: "https://github.com/sruj08/lucidfield",
  subjectOf: {
    "@type": "VideoObject",
    name: "LucidField — 2:47 Launch & Live Product Demo Film",
    description:
      "Walkthrough of LucidField compiling equations, whiteboard photos, and MIT/OpenStax course URLs into post-hoc verified 60 FPS WebGL2 3D instruments with Living KaTeX and stereo WebAudio sonification.",
    duration: "PT2M47S",
    contentUrl: "https://youtu.be/cTTFIbyWdzk",
    embedUrl: "https://youtu.be/cTTFIbyWdzk",
    thumbnailUrl: `${APP_URL}/og-image.png`,
  },
  featureList: [
    "Zero-eval recursive-descent Pratt mathematical AST compiler",
    "Post-hoc mathematical invariant verifier with calibrated epistemic uncertainty",
    "5 WebGL2 PBR kernels: Scalar Surface, Vector Field (RK4), Linear Transform (Eigen), Wave Fourier, Stereo Molecule (Kabsch SO(3))",
    "Live university syllabus URL ingestion (MIT OCW, OpenStax, LibreTexts)",
    "Bi-directional color-linked KaTeX equations and 55-word Socratic coach",
    "Continuous stereo WebAudio harmonic sonification and synchronized ARIA 3D scene tree",
    "Calm non-punitive pacing and 90-second somatic breathing reset",
    "Lossless offline #ir= URL permalinks and Momen Guest GraphQL community gallery",
  ],
  accessibilityFeature: [
    "ARIA live region",
    "fullKeyboardControl",
    "highContrastDisplay",
    "readingOrder",
    "auditoryDescriptions",
  ],
  accessibilityAPI: "ARIA",
  author: [
    { "@type": "Person", name: "sruj08", url: "https://github.com/sruj08" },
    { "@type": "Person", name: "harshadd-ops", url: "https://github.com/harshadd-ops" },
    { "@type": "Person", name: "mridulbansal4", url: "https://github.com/mridulbansal4" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Google+Sans+Flex:opsz,wght@8..144,300..600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
        />
        <link rel="alternate" type="text/plain" title="LLM Context" href="/llms.txt" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="bg-[#faf9f9] text-[#1f1f1f]">
        {/* HeroUI v3 requires NO <HeroUIProvider> */}
        {children}
      </body>
    </html>
  );
}
