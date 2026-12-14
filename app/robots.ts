import type { MetadataRoute } from "next";

import { getSiteOrigin } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/callback",
          "/auth/",
          "/reset-password",
          "/forgot-password",
          "/compte",
          "/pro/",
          "/commander",
          "/mes-transports",
        ],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
