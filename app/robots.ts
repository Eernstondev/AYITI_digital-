import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: ["/*/admin", "/*/formateur", "/*/espace", "/*/entree", "/*/ticket", "/ticket", "/api"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
