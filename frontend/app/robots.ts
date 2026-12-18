import { siteOrigin } from "@/lib/routes";
import { site } from "@/lib/db";
export const dynamic = "force-dynamic";
export default function robots() {
  const origin = siteOrigin();
  if (!site().index) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      disallow: ["/admin", "/api/", "/cart", "/search"],
    },
    ...(origin ? { sitemap: origin + "/sitemap.xml" } : {}),
  };
}
