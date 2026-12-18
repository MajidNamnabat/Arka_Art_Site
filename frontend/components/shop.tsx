"use client";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Checkout } from "./submit";
import { Crumb, Grid, Photo, Product, money, fa, Icon } from "./ui";
import { useBag, Modal } from "./store";
const norm = (s: string) =>
  s.replaceAll("ي", "ی").replaceAll("ك", "ک").replace(/[\s‌]/g, "");
export function Catalog({ route }: { route: string }) {
  const { items, collections } = useBag();
  const params = useSearchParams(),
    router = useRouter(),
    path = usePathname();
  const q = (params.get("q") || "").trim(),
    sort = params.get("sort");
  const filters = [
    ["shop", "همه"],
    ...Array.from(new Map(items.map((p) => [p.category, p])).values()).map(
      (p) => ["shop/" + p.category, p.type],
    ),
    ...collections.map((c) => ["collections/" + c.slug, c.name]),
  ];
  const selected = collections.find((c) => route === "collections/" + c.slug);
  const title =
    route === "search"
      ? "جستجو برای «" + q + "»"
      : route === "shop"
        ? "فروشگاه"
        : filters.find(([url]) => route === url)?.[1] || "";
  const list = items.filter((p) =>
    route === "search"
      ? norm(p.name + p.style + p.text).includes(norm(q))
      : route === "shop" ||
        route === "shop/" + p.category ||
        selected?.slug === p.collection,
  );
  if (sort === "asc" || sort === "desc")
    list.sort((a, b) => (a.price - b.price) * (sort === "asc" ? 1 : -1));
  return (
    <>
      <Crumb name={title} />
      <div className="row heading">
        <h1>
          {title} <small>{fa(list.length)} قطعه</small>
        </h1>
        <select
          aria-label="مرتب‌سازی"
          value={sort || ""}
          onChange={(e) => {
            const s = new URLSearchParams(params.toString());
            if (e.target.value) s.set("sort", e.target.value);
            else s.delete("sort");
            router.replace(path + "?" + s, { scroll: false });
          }}
        >
          <option value="">پیشنهاد نوا</option>
          <option value="asc">ارزان‌ترین</option>
          <option value="desc">گران‌ترین</option>
        </select>
      </div>
      {selected && <p>{selected.text}</p>}
      <div className="actions">
        {filters.map(([url, label]) => (
          <Link
            prefetch={false}
            className={"chip " + (url === route ? "active" : "")}
            key={url}
            href={"/" + url + (sort ? "?sort=" + encodeURIComponent(sort) : "")}
          >
            {label}
          </Link>
        ))}
      </div>
      {route === "shop/rings" && (
        <p>
          <Link prefetch={false} className="link" href="/journal/guide">
            راهنمای سایز انگشتر
          </Link>
        </p>
      )}
      {list.length ? (
        <Grid list={list} />
      ) : (
        <form className="narrow" action="/search">
          <h2>محصولی پیدا نشد</h2>
          <input aria-label="جستجو" name="q" required />
          <button className="btn">جستجوی دوباره</button>
        </form>
      )}
    </>
  );
}
export function Detail({ p }: { p: Product }) {
  const [pic, setPic] = useState(p.image),
    [zoom, setZoom] = useState(false),
    [opt, setOpt] = useState(""),
    [guide, show] = useState(false);
  const { ready, change, items } = useBag(),
    router = useRouter();
  const gallery =
      p.id === 1 ? [p.image, 12] : p.id === 3 ? [p.image, 0] : [p.image],
    ring = p.type === "انگشتر";
  return (
    <>
      <Crumb name={p.name} parent={p.type} href={"/shop/" + p.category} />
      <div className="split product">
        <div className="media">
          <button
            className="large"
            aria-label="بزرگ‌نمایی"
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            <Photo id={pic} label={p.name} priority />
          </button>
          <div className="thumbs">
            {gallery.length > 1 &&
              gallery.map((n, i) => (
                <button
                  key={n}
                  aria-label={"تصویر " + fa(i + 1)}
                  aria-pressed={pic === n}
                  onClick={() => {
                    setPic(n);
                    setZoom(false);
                  }}
                >
                  <Photo id={n} sizes="96px" />
                </button>
              ))}
            <small>برای بزرگ‌نمایی روی تصویر بزنید</small>
          </div>
        </div>
        <div className="info">
          <Link
            prefetch={false}
            className="eyebrow"
            href={"/collections/" + p.collection}
          >
            کالکشن {p.style}
          </Link>
          <h1>{p.name}</h1>
          <p className="price">{money(p.price)}</p>
          <p>{p.text}</p>
          {!!p.opts.length && (
            <>
              <div className="opt">
                <b>{ring ? "انتخاب سایز" : "انتخاب جنس"}</b>
                {ring && (
                  <button className="link" onClick={() => show(true)}>
                    راهنمای سایز
                  </button>
                )}
              </div>
              <div className="actions">
                {p.opts.map((o) => (
                  <button
                    key={o}
                    aria-pressed={opt === o}
                    className={"chip " + (opt === o ? "active" : "")}
                    onClick={() => setOpt(o)}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            className="btn"
            disabled={!p.stock || !ready || (!!p.opts.length && !opt)}
            onClick={() => {
              change(p.id, opt, 1);
              router.push("/cart");
            }}
          >
            <Icon i={3} />
            {p.stock ? "افزودن به سبد خرید" : "ناموجود"}
          </button>
          <details>
            <summary>مشخصات قطعه</summary>کد طرح <bdi>N–00{p.id}</bdi> ·{" "}
            {p.type} · {opt || p.style}
          </details>
          <details>
            <summary>نگهداری زیورآلات</summary>دور از رطوبت و عطر نگه دارید و با
            پارچه‌ی نرم تمیز کنید.
          </details>
          <details>
            <summary>امکان تغییر طرح</summary>
            <Link prefetch={false} className="link" href="/contact">
              درخواست ساخت سفارشی
            </Link>
          </details>
        </div>
      </div>
      <div className="row">
        <h2>از همین کالکشن</h2>
        <Link prefetch={false} href={"/collections/" + p.collection}>
          دیدن مجموعه ←
        </Link>
      </div>
      <Grid list={items.filter((t) => t.style === p.style && t.id !== p.id)} />
      {guide && (
        <Modal title="راهنمای سایز" onClose={() => show(false)}>
          <h2>راهنمای سایز انگشتر</h2>
          <p>قطر داخلی حلقه را بدون ضخامت فلز اندازه بگیرید.</p>
          <p>
            ۱۶٫۶ میلی‌متر ← سایز ۵۲
            <br />
            ۱۷٫۲ میلی‌متر ← سایز ۵۴
            <br />
            ۱۷٫۸ میلی‌متر ← سایز ۵۶
          </p>
          <button className="btn" onClick={() => show(false)}>
            بازگشت به محصول
          </button>
        </Modal>
      )}
    </>
  );
}
export function Cart() {
  const { ready, lines, change, items, clear } = useBag();
  const [receipt, save] = useState("");
  const [review, show] = useState(false);
  const rows = lines
    .filter((l) => items.some((p) => p.id === l.id))
    .map((l) => ({
      ...l,
      p: items.find((p) => p.id === l.id)!,
    }));
  const total = money(rows.reduce((n, r) => n + r.p.price * r.qty, 0));
  if (!ready)
    return (
      <div className="cart-loading" aria-busy="true">
        <h1>سبد خرید</h1>
        <p>در حال بارگذاری…</p>
      </div>
    );
  return (
    <>
      <div className="row">
        <h1>سبد خرید</h1>
        <Link prefetch={false} href="/shop">
          ادامه خرید ←
        </Link>
      </div>
      {rows.length ? (
        <div className="order">
          <div>
            {rows.map(({ p, opt, qty }) => (
              <div key={p.slug + opt} className="item">
                <Photo id={p.image} sizes="112px" />
                <div>
                  <Link
                    prefetch={false}
                    className="link"
                    href={"/product/" + p.slug}
                  >
                    {p.name}
                  </Link>
                  <br />
                  {opt}
                  <br />
                  {money(p.price * qty)}
                </div>
                <div className="actions">
                  <button
                    aria-label="افزایش"
                    disabled={qty >= 99}
                    onClick={() => change(p.id, opt, 1)}
                  >
                    ＋
                  </button>
                  {fa(qty)}
                  <button
                    aria-label="کاهش"
                    disabled={qty === 1}
                    onClick={() => change(p.id, opt, -1)}
                  >
                    −
                  </button>
                  <button onClick={() => change(p.id, opt, -qty)}>حذف</button>
                </div>
              </div>
            ))}
          </div>
          <aside>
            <h2 className="price">خلاصه سفارش</h2>
            <p>تعداد قطعات　{fa(rows.reduce((s, r) => s + r.qty, 0))}</p>
            <p aria-live="polite">
              مجموع　<strong>{total}</strong>
            </p>
            <button className="btn" onClick={() => show(true)}>
              مرور سفارش
            </button>
            <p>
              <small>
                پس از ثبت درخواست، استودیو برای هماهنگی با شما تماس می‌گیرد.
                پرداخت آنلاین فعال نیست.
              </small>
            </p>
          </aside>
        </div>
      ) : (
        <section className="narrow">
          <h2>{receipt ? "درخواست ثبت شد" : "سبد شما خالی است"}</h2>
          {receipt && (
            <p role="status">
              کد پیگیری <bdi>{receipt}</bdi> · پرداختی انجام نشده است.
            </p>
          )}
          <Link prefetch={false} className="btn" href="/shop">
            مشاهده فروشگاه
          </Link>
        </section>
      )}
      {review && (
        <Modal title="مرور سفارش" onClose={() => show(false)}>
          <h2>مرور سفارش</h2>
          {rows.map(({ p, opt, qty }) => (
            <p key={p.slug + opt}>
              {p.name} {opt} × {fa(qty)}
            </p>
          ))}
          <strong>{total}</strong>
          <Checkout
            rows={rows}
            complete={(id) => {
              save(id);
              show(false);
              clear();
            }}
          />
        </Modal>
      )}
    </>
  );
}
