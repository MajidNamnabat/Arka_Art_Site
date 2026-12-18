import { siteOrigin, routes } from "@/lib/routes";
import { site } from "@/lib/db";
export const dynamic = "force-dynamic";
export default function sitemap() {
  const origin = siteOrigin();
  if (!origin || !site().index) return [];
  return Object.keys(routes())
    .filter((path) => !["cart", "search"].includes(path))
    .map((path) => ({ url: origin + "/" + path }));
}
