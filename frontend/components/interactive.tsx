"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { fa, Photo, Icon } from "./ui";
import { Modal } from "./store";

const slides = [
  [
    0,
    "رقصِ منحنی‌ها",
    "زیورآلات دست‌ساز از مجموعه‌ی سیال",
    "/collections/fluid",
    "مشاهده کالکشن",
  ],
  [
    2,
    "نقشِ شمسه",
    "روایتی از هندسه‌ی ایرانی در یک آویز",
    "/collections/geometry",
    "کالکشن هندسی",
  ],
  [
    1,
    "حلقه‌ی موج",
    "پیچشی نرم، روی انگشت شما",
    "/product/wave",
    "مشاهده انگشتر",
  ],
] as const;
function useSwipe(move: (delta: number) => void) {
  const start = useRef([0, 0]);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = [e.touches[0].clientX, e.touches[0].clientY];
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const t = e.changedTouches[0],
        dx = t.clientX - start.current[0];
      if (
        Math.abs(dx) >
        Math.max(45, Math.abs(t.clientY - start.current[1]) * 1.5)
      )
        move(Math.sign(dx));
    },
  };
}
export function Hero({ headline, intro }: { headline: string; intro: string }) {
  const [index, set] = useState(0);
  const [id, title, sub, href, action] = slides[index];
  const move = (d: number) =>
    set((i) => (i + d + slides.length) % slides.length);
  return (
    <section className="hero" aria-label="منتخب نوا" {...useSwipe(move)}>
      <div className="copy" aria-live="polite">
        <div className="eyebrow">استودیوی زیورآلات</div>
        <h1>{index ? title : headline}</h1>
        <p>{index ? sub : intro}</p>
        <Link prefetch={false} className="btn" href={href}>
          {action}
          <Icon i={4} />
        </Link>
      </div>
      <Photo key={id} id={id} label={title} priority />
      <div className="arrows">
        <button aria-label="قبلی" onClick={() => move(-1)}>
          <Icon i={5} />
        </button>
        <button aria-label="بعدی" onClick={() => move(1)}>
          <Icon i={4} />
        </button>
        <small>{fa(index + 1)} / ۳</small>
      </div>
    </section>
  );
}
const shots = [12, 2, 0, 10, 8, 7, 11, 5, 4];
const titles = [
  "حلقه روی دست",
  "شمسه",
  "پیچک",
  "پرداخت فلز",
  "مروارید",
  "مهر",
  "میز طراحی",
  "ستاره",
  "باغ",
];
export function Gallery() {
  const [index, set] = useState(-1);
  function move(d: number) {
    set((i) => (i + d + shots.length) % shots.length);
  }
  const swipe = useSwipe(move);
  useEffect(() => {
    if (index < 0) return;
    function arrow(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") move(1);
      if (e.key === "ArrowRight") move(-1);
    }
    window.addEventListener("keydown", arrow);
    return () => window.removeEventListener("keydown", arrow);
  }, [index]);
  return (
    <>
      <div className="grid shots">
        {shots.map((id, i) => (
          <button key={id} onClick={() => set(i)}>
            <Photo
              id={id}
              sizes="(max-width:689px) 45vw, 31vw"
              label={titles[i]}
            />
          </button>
        ))}
      </div>
      {index >= 0 && (
        <Modal title="گالری" onClose={() => set(-1)}>
          <div {...swipe}>
            <Photo id={shots[index]} label={titles[index]} />
            <div className="opt">
              <button aria-label="قبلی" onClick={() => move(-1)}>
                <Icon i={5} />
              </button>
              <span aria-live="polite">
                {titles[index]}　{fa(index + 1)} / ۹
              </span>
              <button aria-label="بعدی" onClick={() => move(1)}>
                <Icon i={4} />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Inquiry() {
  const [done, set] = useState("");
  const [busy, send] = useState(false),
    [error, fail] = useState("");
  return (
    <div className="split contact">
      <section>
        <h1>تماس با استودیو</h1>
        <p>
          برای مشاوره‌ی خرید یا ساخت سفارشی، موضوع پیام را انتخاب کنید. اگر طرحی
          در ذهن دارید، می‌توانید تصویر آن را هم پیوست کنید.
        </p>
        <Photo id={11} label="میز طراحی نوا" />
        <Link prefetch={false} className="link" href="/custom">
          درباره ساخت سفارشی ←
        </Link>
      </section>
      {done ? (
        <aside role="status">
          <h2>درخواست ثبت شد</h2>
          <p>
            کد پیگیری <bdi>{done}</bdi>
          </p>
          <button className="btn" onClick={() => set("")}>
            درخواست جدید
          </button>
        </aside>
      ) : (
        <form
          method="post"
          onSubmit={async (e) => {
            e.preventDefault();
            send(true);
            fail("");
            try {
              const result = await fetch("/api/inquiry", {
                method: "POST",
                body: new FormData(e.currentTarget),
              });
              const data = await result.json();
              if (result.ok) set(data.id);
              else fail(data.error);
            } catch {
              fail("ارتباط برقرار نشد");
            } finally {
              send(false);
            }
          }}
        >
          <label>
            نام
            <input name="name" required pattern=".*\S.*" maxLength={70} />
          </label>
          <label>
            ایمیل
            <input name="email" type="email" dir="ltr" required />
          </label>
          <label>
            موضوع
            <select name="subject">
              <option>ساخت سفارشی</option>
              <option>راهنمای خرید</option>
              <option>نگهداری زیورآلات</option>
            </select>
          </label>
          <label>
            پیام
            <textarea
              name="message"
              maxLength={5000}
              rows={4}
              required
              onChange={(e) =>
                e.target.setCustomValidity(
                  e.target.value.trim() ? "" : "پیام را وارد کنید",
                )
              }
            />
          </label>
          <label>
            تصویر دلخواه (اختیاری)
            <input
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const el = e.target,
                  f = el.files?.[0];
                el.setCustomValidity(
                  f &&
                    (f.size > 5242880 ||
                      !["image/png", "image/jpeg", "image/webp"].includes(
                        f.type,
                      ))
                    ? "نوع یا حجم تصویر مجاز نیست."
                    : "",
                );
                el.reportValidity();
              }}
            />
          </label>
          <small>
            تصویر PNG، JPG یا WebP تا ۵ مگابایت. پیام و تصویر برای مدیر استودیو
            ذخیره می‌شوند.
          </small>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="btn">
            ارسال درخواست
          </button>
        </form>
      )}
    </div>
  );
}
