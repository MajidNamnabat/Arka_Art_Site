import "./globals.css";
import Link from "next/link";
import { Storefront } from "@/components/store";
import { catalog, site } from "@/lib/db";
export const dynamic = "force-dynamic";
export function generateMetadata() {
  const cfg = site();
  return {
    title: { default: cfg.title, template: "%s | " + cfg.title },
    description: cfg.description,
    robots: { index: cfg.index, follow: cfg.index },
  };
}
const groups = [
  [
    "کشف نوا",
    "فروشگاه",
    "shop",
    "کالکشن‌ها",
    "collections",
    "گالری تصاویر",
    "gallery",
  ],
  [
    "استودیو",
    "داستان نوا",
    "about",
    "ساخت سفارشی",
    "custom",
    "یادداشت‌ها",
    "journal",
  ],
  [
    "راهنما",
    "سایز انگشتر",
    "journal/guide",
    "تماس با ما",
    "contact",
    "حریم خصوصی",
    "privacy",
  ],
];
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html dir="rtl" lang="fa">
      <body>
        <a className="skip" href="#main">
          رفتن به محتوا
        </a>
        <Storefront
          brand={site().brand}
          products={catalog().items}
          ranges={catalog().collections}
        >
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </Storefront>
        <footer>
          <section>
            <Link prefetch={false} className="brand" href="/">
              {site().brand}
            </Link>
            <p>{site().description}</p>
          </section>
          {groups.map((g) => (
            <section key={g[0]}>
              <b>{g[0]}</b>
              {[1, 3, 5].map((i) => (
                <Link prefetch={false} key={i} href={"/" + g[i + 1]}>
                  {g[i]}
                </Link>
              ))}
            </section>
          ))}
          <div className="fine">
            {site().title} • استودیوی زیورآلات
            <Link prefetch={false} href="/">
              بازگشت به خانه ↑
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
