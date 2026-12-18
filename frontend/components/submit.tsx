"use client";
import { useState, useRef } from "react";
import type { Product } from "./ui";
export function Checkout({
  rows,
  complete,
}: {
  rows: { id: number; qty: number; opt: string; p: Product }[];
  complete: (id: string) => void;
}) {
  const key = useRef(""),
    [busy, set] = useState(false),
    [error, fail] = useState("");
  return (
    <form
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        set(true);
        fail("");
        try {
          const form = new FormData(e.currentTarget);
          key.current ||= crypto.randomUUID();
          form.set("key", key.current);
          form.set(
            "lines",
            JSON.stringify(
              rows.map(({ id, qty, opt, p }) => ({
                id,
                qty,
                opt,
                price: p.price,
              })),
            ),
          );
          const res = await fetch("/api/order", { method: "POST", body: form }),
            data = await res.json();
          if (res.ok) complete(data.id);
          else fail(data.error);
        } catch {
          fail("پاسخ دریافت نشد. دوباره تلاش کنید.");
        } finally {
          set(false);
        }
      }}
    >
      <label>
        نام خریدار
        <input name="name" required maxLength={70} />
      </label>
      <label>
        ایمیل برای هماهنگی
        <input name="email" required type="email" dir="ltr" />
      </label>
      <small>
        این درخواست در استودیو ذخیره می‌شود. هیچ مبلغی پرداخت نمی‌کنید.
      </small>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="btn">
        ثبت درخواست سفارش
      </button>
    </form>
  );
}
