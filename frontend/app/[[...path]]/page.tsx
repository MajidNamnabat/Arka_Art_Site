import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { catalog, site } from "@/lib/db";
export const dynamic = "force-dynamic";
import { Grid, Card, Crumb, Feature, Photo, fa } from "@/components/ui";
import { Hero, Gallery, Inquiry } from "@/components/interactive";
import { Catalog, Detail, Cart } from "@/components/shop";

import { routes, siteOrigin } from "@/lib/routes";
type Props = { params: Promise<{ path?: string[] }> };
export async function generateMetadata({ params }: Props) {
  const path = (await params).path?.join("/") || "";
  const origin = siteOrigin(),
    { items, stories, collections } = catalog();
  const description =
    items.find((i) => "product/" + i.slug === path)?.text ??
    stories.find((i) => "journal/" + i.slug === path)?.excerpt ??
    collections.find((i) => "collections/" + i.slug === path)?.text ??
    site().description;
  return {
    description,
    ...(origin && !["cart", "search"].includes(path)
      ? { alternates: { canonical: origin + "/" + path } }
      : {}),
    title: routes()[path],
    ...(["cart", "search"].includes(path) ? { robots: { index: false } } : {}),
  };
}
function Home() {
  const { items } = catalog(),
    cfg = site();
  return (
    <>
      <Hero headline={cfg.headline} intro={cfg.intro} />
      <div className="row">
        <h2>زیورآلات نوا</h2>
        <Link prefetch={false} className="link" href="/shop">
          همه محصولات ←
        </Link>
      </div>
      <div className="grid categories">
        {Array.from(
          new Map([...items].reverse().map((p) => [p.category, p])).values(),
        )
          .reverse()
          .map((p) => (
            <Card
              key={p.id}
              id={p.image}
              name={p.type}
              href={"/shop/" + p.category}
            />
          ))}
      </div>
      <Feature
        tag="از میز کار نوا"
        title="از طرح تا قطعه"
        text="اگر طرحی در ذهن دارید، با یک تصویر یا چند خط توضیح شروع کنید. مراحل طراحی و ساخت را اینجا ببینید."
        id={11}
        href="/custom"
        cta="سفارش اختصاصی"
      />
      <div className="row">
        <h2>انتخاب استودیو</h2>
        <Link prefetch={false} className="link" href="/collections">
          همه کالکشن‌ها ←
        </Link>
      </div>
      <Grid
        list={[4, 8, 5, 7]
          .flatMap((id) => items.filter((p) => p.id === id))
          .concat(items.filter((p) => ![4, 8, 5, 7].includes(p.id)))
          .slice(0, 4)}
      />
    </>
  );
}
export default async function Page({ params }: Props) {
  const { items, collections, stories } = catalog(),
    titles = routes();
  const route = (await params).path?.join("/") || "";
  if (!Object.hasOwn(titles, route)) notFound();
  const name = titles[route];
  const product = items.find((p) => "product/" + p.slug === route);
  if (product) {
    const origin = siteOrigin();
    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.text,
      sku: product.slug,
      brand: { "@type": "Brand", name: site().brand },
      image:
        origin +
        (product.image > 100
          ? "/media/" + product.image
          : "/images/" + product.image + ".webp"),
      offers: {
        "@type": "Offer",
        url: origin + "/" + route,
        price: product.price * 10,
        priceCurrency: "IRR",
        availability:
          "https://schema.org/" + (product.stock ? "InStock" : "OutOfStock"),
      },
    };
    return (
      <>
        {origin && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
            }}
          />
        )}
        <Detail p={product} key={product.slug} />
      </>
    );
  }
  const story = stories.find((s) => "journal/" + s.slug === route);
  if (story) {
    const [href, cta] =
      story.slug === "guide"
        ? ["/shop/rings", "دیدن انگشترها"]
        : story.slug === "care"
          ? ["/contact", "پرسش از استودیو"]
          : ["/product/sun", "دیدن گردنبند شمسه"];
    return (
      <>
        <Crumb name={story.category} href="/journal" parent="یادداشت‌ها" />
        <Feature
          id={story.image}
          primary
          title={story.title}
          tag={story.category}
          text={story.excerpt}
          href="/journal"
          cta="همه یادداشت‌ها"
        />
        <article className="narrow prose">
          <div dangerouslySetInnerHTML={{ __html: story.content }} />
          <Link prefetch={false} href={href} className="btn">
            {cta}
          </Link>
        </article>
      </>
    );
  }
  if (
    route === "search" ||
    route === "shop" ||
    route.startsWith("shop/") ||
    route.startsWith("collections/")
  )
    return (
      <Suspense
        fallback={
          <>
            <h1>{name}</h1>
            {route !== "search" && (
              <Grid
                list={items.filter(
                  (p) =>
                    route === "shop" ||
                    route.endsWith("/" + p.category) ||
                    route.endsWith("/" + p.collection),
                )}
              />
            )}
          </>
        }
      >
        <Catalog route={route} />
      </Suspense>
    );
  switch (route) {
    case "":
      return <Home />;
    case "cart":
      return <Cart />;
    case "contact":
      return (
        <>
          <Crumb name={name} />
          <Inquiry />
        </>
      );
    case "collections":
      return (
        <>
          <Crumb name={name} />
          <h1>کالکشن‌های نوا</h1>
          {collections.map((c, i) => (
            <Feature
              key={c.slug}
              title={c.name}
              text={c.text}
              id={c.image}
              href={"/collections/" + c.slug}
              tag={"مجموعه‌ " + fa(i + 1) + " از {fa(collections.length)}"}
              cta="مشاهده قطعات"
            />
          ))}
        </>
      );
    case "gallery":
      return (
        <>
          <Crumb name={name} />
          <div className="row">
            <h1>از کارگاه تا روی تن</h1>
            <Link prefetch={false} href="/shop">
              فروشگاه ←
            </Link>
          </div>
          <Gallery />
        </>
      );
    case "about":
      return (
        <>
          <Crumb name={name} />
          <Feature
            tag="استودیوی زیورآلات نوا"
            primary
            title="از کاغذ تا فلز"
            text={site().about}
            id={11}
            href="/journal/sketch"
            cta="داستان شمسه"
          />
          <Feature
            tag="در کارگاه"
            title="رد دست روی فلز"
            text="در مجموعه‌ی سیال، یک نوار را آرام می‌پیچانیم. نور روی یک سمت می‌نشیند و سمت دیگر در سایه می‌ماند. پرداخت نهایی همین تضاد را نمایان می‌کند."
            id={10}
            href="/gallery"
            cta="گالری تصاویر"
          />
        </>
      );
    case "custom":
      return (
        <>
          <Crumb name={name} />
          <Feature
            tag="خدمات استودیو"
            primary
            title="قطعه‌ای برای شما"
            text="از یادگاری‌های خانوادگی یا یک نقش آشنا الهام بگیرید. می‌توانید طرح تازه‌ای پیشنهاد کنید یا یکی از قطعات نوا را تغییر دهید."
            id={10}
            href="/custom/process"
            cta="مراحل ساخت"
          />
          <div className="row">
            <h2>از کجا شروع کنیم؟</h2>
          </div>
          <div className="duo">
            <Card id={11} name="طراحی از روی ایده" href="/custom/process" />
            <Card id={12} name="تغییر اندازه و جزئیات" href="/custom/resize" />
          </div>
        </>
      );
    case "custom/process":
    case "custom/resize": {
      const resize = route.endsWith("resize");
      const steps = resize
        ? [
            "نام قطعه، اندازه‌ی فعلی و تغییر موردنظر را بنویسید.",
            "جنس، ضخامت و محل اتصال را برای امکان تغییر بررسی می‌کنیم.",
            "پیش از شروع کار، اندازه‌ی نهایی و هزینه را با شما مرور می‌کنیم.",
          ]
        : [
            "تصویر یا شرح کوتاهی از ایده، کاربرد و اندازه‌ی قطعه بفرستید.",
            "فرم اولیه، جنس فلز و برآورد هزینه را با هم مرور می‌کنیم.",
            "پس از تأیید شما، قطعه را می‌سازیم و پیش از تحویل پرداخت می‌کنیم.",
          ];
      return (
        <>
          <Crumb name={name} parent="ساخت سفارشی" href="/custom" />
          <div className="split">
            <Photo id={resize ? 12 : 11} label={name} />
            <section className="info">
              <h1>{name}</h1>
              {steps.map((s, i) => (
                <p key={i} className="step">
                  <b>{fa(i + 1)}</b>
                  {s}
                </p>
              ))}
              <Link prefetch={false} className="btn" href="/contact">
                درخواست مشاوره
              </Link>
            </section>
          </div>
        </>
      );
    }
    case "journal":
      return (
        <>
          <Crumb name={name} />
          <h1>دفتر نوا</h1>
          <div className="grid">
            {stories.map((s) => (
              <Link
                prefetch={false}
                className="card"
                key={s.slug}
                href={"/journal/" + s.slug}
              >
                <Photo id={s.image} />
                <small>{s.category}</small>
                <strong>{s.title}</strong>
                <p>{s.excerpt}</p>
              </Link>
            ))}
          </div>
        </>
      );
    case "privacy":
      return (
        <section className="narrow">
          <h1>حریم خصوصی</h1>
          <p>
            سبد خرید در همین مرورگر ذخیره می‌شود. برای پاک کردن آن، قطعات را از
            سبد حذف کنید. عبارت جستجو در نشانی صفحه دیده می‌شود. در صورت ارسال
            فرم تماس، نام، ایمیل، متن و تصویر اختیاری برای بررسی در اختیار مدیر
            قرار می‌گیرند. درخواست سفارش نیز همراه با اطلاعات تماس و فهرست قطعات
            ذخیره می‌شود. هیچ پرداختی انجام نمی‌شود.
          </p>
          <Link prefetch={false} href="/">
            بازگشت به خانه
          </Link>
        </section>
      );
    default:
      notFound();
  }
}
