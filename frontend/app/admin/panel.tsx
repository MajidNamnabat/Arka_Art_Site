"use client";
import type { dashboard } from "@/lib/db";
import { useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Photo, fa, money } from "@/components/ui";

type Data = ReturnType<typeof dashboard>;
const sections = {
  inbox: "درخواست‌ها",
  product: "محصولات",
  collection: "کالکشن‌ها",
  story: "یادداشت‌ها",
  media: "رسانه‌ها",
  settings: "تنظیمات سایت",
};
type Section = keyof typeof sections;
const states = {
  new: "جدید",
  processing: "در حال بررسی",
  done: "تکمیل شده",
  cancelled: "لغو شده",
};
function Form({
  action,
  label,
  children,
}: {
  action: string;
  label: string;
  children?: ReactNode;
}) {
  const [msg, set] = useState(""),
    [busy, wait] = useState(false),
    router = useRouter();
  return (
    <form
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget,
          body = new FormData(form);
        if (action === "remove" && !confirm("تصویر حذف شود؟")) return;
        if (
          action === "status" &&
          body.get("status") === "cancelled" &&
          !confirm(
            "این لغو نهایی است. در صورت سفارش، موجودی بازگردانده می‌شود.",
          )
        )
          return;
        wait(true);
        set("");
        try {
          const r = await fetch("/api/" + action, { method: "POST", body }),
            data = await r.json();
          if (!r.ok) {
            set(data.error);
            return;
          }
          if (action === "login" || action === "logout") {
            location.replace("/admin");
            return;
          }
          if (action === "upload" || body.get("version") === "0") form.reset();
          set("ذخیره شد");
          router.refresh();
        } catch {
          set("خطا در ارتباط با سرور");
        } finally {
          wait(false);
        }
      }}
    >
      {children}
      <button disabled={busy} className="btn">
        {busy ? "در حال ذخیره…" : label}
      </button>
      {msg && <small role="status">{msg}</small>}
    </form>
  );
}
const names: Record<string, string> = {
  name: "نام",
  text: "توضیحات",
  price: "قیمت به تومان",
  stock: "موجودی",
  opts: "گزینه‌ها با ویرگول",
  category: "موضوع",
  title: "عنوان",
  excerpt: "خلاصه",
  content: "متن مقاله (HTML ساده)",
  brand: "نشان نوشتاری",
  description: "توضیحات متا و پایین صفحه",
  headline: "تیتر صفحه اول",
  intro: "متن زیر تیتر",
  about: "درباره استودیو",
  caption: "نام تصویر",
};
type RecordFields = Record<string, string | number | boolean | string[]>;
function Field({ field, row }: { field: string; row: RecordFields }) {
  const value = String(row[field] ?? "");
  return (
    <label>
      {names[field]}
      {["text", "content", "excerpt", "about"].includes(field) ? (
        <textarea
          rows={field === "content" ? 10 : 3}
          name={field}
          required
          defaultValue={value}
        />
      ) : (
        <input
          name={field}
          required={field !== "opts"}
          type={["price", "stock"].includes(field) ? "number" : "text"}
          min={field === "price" ? 1 : 0}
          defaultValue={value}
        />
      )}
    </label>
  );
}
function Editor({
  kind,
  row,
  data,
}: {
  kind: Section;
  row: RecordFields;
  data: Data;
}) {
  const fields =
    kind === "product"
      ? ["name", "price", "stock", "opts", "text"]
      : kind === "story"
        ? ["title", "category", "excerpt", "content"]
        : kind === "collection"
          ? ["name", "text"]
          : ["brand", "title", "description", "headline", "intro", "about"];
  return (
    <Form action="save" label="ذخیره تغییرات">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="version" value={String(row.version || 0)} />
      {row.slug ? (
        <input type="hidden" name="slug" value={String(row.slug)} />
      ) : (
        <label>
          شناسه انگلیسی در نشانی صفحه
          <input
            name="slug"
            dir="ltr"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
          />
        </label>
      )}
      {fields.map((k) => (
        <Field key={k} field={k} row={row} />
      ))}
      {kind === "product" && (
        <div className="duo">
          <label>
            نوع قطعه
            <select
              name="category"
              defaultValue={String(row.category || "rings")}
            >
              <option value="rings">انگشتر</option>
              <option value="necklaces">گردنبند</option>
              <option value="earrings">گوشواره</option>
            </select>
          </label>
          <label>
            کالکشن
            <select
              name="collection"
              defaultValue={String(row.collection || "fluid")}
            >
              {data.collections.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {kind !== "settings" && (
        <label>
          تصویر
          <select name="image" defaultValue={Number(row.image || 0)}>
            {Array.from({ length: 13 }, (_, i) => (
              <option value={i} key={i}>
                تصویر استودیو {fa(i)}
              </option>
            ))}
            {data.media.map((m) => (
              <option value={m.id} key={m.id}>
                {m.caption}
              </option>
            ))}
          </select>
        </label>
      )}
      {kind === "settings" ? (
        <label>
          <input type="checkbox" name="index" defaultChecked={!!row.index} />{" "}
          نمایش در موتورهای جستجو
        </label>
      ) : (
        kind !== "collection" && (
          <label>
            <input
              type="checkbox"
              name="published"
              defaultChecked={!!row.published}
            />{" "}
            انتشار عمومی
          </label>
        )
      )}
    </Form>
  );
}
export default function Admin({ data }: { data: Data | null }) {
  const [tab, go] = useState<Section>("inbox");
  if (!data)
    return (
      <section className="cms narrow">
        <h1>ورود مدیر استودیو</h1>
        <Form action="login" label="ورود">
          <label>
            رمز مدیریت
            <input
              type="password"
              dir="ltr"
              autoComplete="current-password"
              name="password"
              required
            />
          </label>
        </Form>
      </section>
    );
  const docs =
    tab === "product"
      ? data.items
      : tab === "story"
        ? data.stories
        : data.collections;
  return (
    <section className="cms">
      <div className="row">
        <h1>مدیریت استودیو</h1>
        <Form action="logout" label="خروج" />
      </div>
      <div className="actions">
        {(Object.keys(sections) as Section[]).map((k) => (
          <button
            key={k}
            onClick={() => go(k)}
            className={"chip " + (tab === k ? "active" : "")}
          >
            {sections[k]}{" "}
            {k === "inbox"
              ? fa(data.requests.filter((r) => r.status === "new").length)
              : ""}
          </button>
        ))}
      </div>
      <div className="desk" key={tab}>
        {tab === "settings" ? (
          <Editor
            kind={tab}
            row={{ ...data.settings, slug: "site" }}
            data={data}
          />
        ) : tab === "inbox" ? (
          <>
            {!data.requests.length && <p>هنوز درخواستی ثبت نشده است.</p>}
            {data.requests.map((r) => (
              <details key={r.id}>
                <summary>
                  {r.kind === "order" ? "سفارش" : "پیام"} · {r.data.name} ·{" "}
                  {states[r.status as keyof typeof states]} ·{" "}
                  {new Date(r.date).toLocaleDateString("fa-IR")}
                </summary>
                <p>
                  <bdi>{r.id}</bdi>　<bdi>{r.data.email}</bdi>
                </p>
                {r.kind === "order" ? (
                  <>
                    {r.data.lines.map(
                      (
                        l: {
                          name: string;
                          opt: string;
                          qty: number;
                          price: number;
                        },
                        i: number,
                      ) => (
                        <p key={i}>
                          {l.name} {l.opt} × {fa(l.qty)} ·{" "}
                          {money(l.price * l.qty)}
                        </p>
                      ),
                    )}
                    <strong>جمع پرداخت‌نشده {money(r.data.total)}</strong>
                  </>
                ) : (
                  <>
                    <h3>{r.data.subject}</h3>
                    <p>{r.data.message}</p>
                    {r.image && (
                      <a
                        href={"/media/" + r.image}
                        target="_blank"
                        rel="noopener"
                      >
                        مشاهده پیوست خصوصی ←
                      </a>
                    )}
                  </>
                )}
                {r.status !== "cancelled" && (
                  <Form action="status" label="ثبت وضعیت">
                    <input type="hidden" name="id" value={r.id} />
                    <select
                      aria-label="وضعیت"
                      defaultValue={r.status}
                      name="status"
                    >
                      {Object.entries(states).map(([v, t]) => (
                        <option key={v} value={v}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </Form>
                )}
              </details>
            ))}
          </>
        ) : tab === "media" ? (
          <>
            <Form action="upload" label="افزودن تصویر">
              <Field field="caption" row={{}} />
              <label>
                تصویر عمومی تا ۵ مگابایت
                <input
                  type="file"
                  name="image"
                  required
                  accept="image/png,image/jpeg,image/webp"
                />
              </label>
            </Form>
            <div className="grid">
              {data.media.map((m) => (
                <div key={m.id}>
                  <Photo id={m.id} label={m.caption} />
                  {m.caption}
                  <Form action="remove" label="حذف">
                    <input type="hidden" name="image" value={m.id} />
                  </Form>
                </div>
              ))}
              {Array.from({ length: 13 }, (_, i) => (
                <div key={i}>
                  <Photo id={i} />
                  تصویر استودیو {fa(i)}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <details>
              <summary>＋ افزودن</summary>
              <Editor kind={tab} row={{}} data={data} />
            </details>
            {docs.map((row) => (
              <details key={row.slug}>
                <summary>
                  {"name" in row ? row.name : row.title}{" "}
                  {"published" in row && !row.published ? " · پیش‌نویس" : ""}{" "}
                  {"stock" in row ? " · موجودی " + fa(Number(row.stock)) : ""}
                </summary>
                <Editor kind={tab} key={row.version} row={row} data={data} />
              </details>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
