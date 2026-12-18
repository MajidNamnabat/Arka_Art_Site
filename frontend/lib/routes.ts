import { links } from "@/catalog";
import { catalog } from "./db";
export function routes() {
  const { items, collections, stories } = catalog();
  const titles: Record<string, string> = Object.fromEntries([
    ...Object.entries(links),
    ["", "استودیوی زیورآلات"],
    ["gallery", "گالری تصاویر"],
    ["cart", "سبد خرید"],
    ["search", "جستجو"],
    ["privacy", "حریم خصوصی"],
    ["custom/process", "طراحی از روی ایده"],
    ["custom/resize", "تغییر اندازه و جزئیات"],
    ...items.map((p) => ["product/" + p.slug, p.name]),
    ...items.map((p) => ["shop/" + p.category, p.type]),
    ...collections.map((c) => ["collections/" + c.slug, c.name]),
    ...stories.map((s) => ["journal/" + s.slug, s.title]),
  ]);
  return titles;
}

export function siteOrigin() {
  const url = process.env.NAVA_SITE_URL;
  if (!url) return null;
  const parsed = new URL(url);
  if (!["https:", "http:"].includes(parsed.protocol))
    throw Error("Invalid NAVA_SITE_URL");
  return parsed.origin;
}
