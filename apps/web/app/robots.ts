import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://lucidfield.duckdns.org";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt", "/llms-full.txt", "/sitemap.xml", "/design-specimen.html"],
        disallow: ["/api/compile", "/api/ingest", "/api/coach"],
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "PerplexityBot",
          "Googlebot",
          "Google-Extended",
          "Applebot",
          "Bingbot",
          "DuckDuckBot",
        ],
        allow: ["/", "/llms.txt", "/llms-full.txt", "/sitemap.xml", "/design-specimen.html"],
        disallow: ["/api/compile", "/api/ingest", "/api/coach"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
