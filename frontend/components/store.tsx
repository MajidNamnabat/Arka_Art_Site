"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useLayoutEffect,
  ReactNode,
} from "react";
import type { Product } from "./ui";
import { collections, links } from "@/catalog";
import { fa, Icon } from "./ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
type Line = { id: number; opt: string; qty: number };
type Store = {
  items: Product[];
  collections: typeof collections;
  clear: () => void;
  lines: Line[];
  ready: boolean;
  change: (id: number, opt: string, delta: number) => void;
};
const context = createContext<Store | null>(null);
export function useBag() {
  return useContext(context)!;
}
const key = "nava.bag.v1";
function read(items: Product[]): Line[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return saved.filter((l: Line) => {
      const p = items.find((p) => p.id === l.id);
      return (
        p &&
        Number.isSafeInteger(l.qty) &&
        l.qty > 0 &&
        l.qty <= 99 &&
        (p.opts.length ? p.opts.includes(l.opt) : l.opt === "")
      );
    });
  } catch {
    return [];
  }
}
export function Storefront({
  children,
  products: items,
  ranges,
  brand,
}: {
  children: ReactNode;
  products: Product[];
  ranges: typeof collections;
  brand: string;
}) {
  const [lines, set] = useState<Line[]>([]),
    [ready, readySet] = useState(false);
  useEffect(() => {
    set(read(items));
    readySet(true);
    const sync = (e: StorageEvent) => {
      if (e.key === key || !e.key) set(read(items));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [items]);
  function change(id: number, opt: string, delta: number) {
    const found = lines.find((l) => l.id === id && l.opt === opt);
    const updated = found
      ? lines
          .map((l) =>
            l === found ? { ...l, qty: Math.min(99, l.qty + delta) } : l,
          )
          .filter((l) => l.qty > 0)
      : [...lines, { id, opt, qty: 1 }];
    set(updated);
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {}
  }
  return (
    <context.Provider
      value={{
        lines,
        ready,
        change,
        items,
        collections: ranges,
        clear: () => {
          set([]);
          try {
            localStorage.removeItem(key);
          } catch {}
        },
      }}
    >
      <Header brand={brand} />
      {children}
    </context.Provider>
  );
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) onClose();
      }}
    >
      <button className="close" aria-label="بستن" onClick={onClose}>
        ×
      </button>
      {children}
    </dialog>
  );
}
function Header({ brand }: { brand: string }) {
  const path = usePathname(),
    { lines } = useBag(),
    count = lines.reduce((n, l) => n + l.qty, 0);
  const [panel, open] = useState("");
  useEffect(() => open(""), [path]);
  const menu = Object.entries(links).map(([id, t]) => (
    <Link
      prefetch={false}
      className={path.split("/")[1] === id ? "current" : ""}
      key={id}
      href={"/" + id}
    >
      {t}
    </Link>
  ));
  const account = (
    <button
      className="desktop"
      aria-label="حساب کاربری"
      onClick={() => open("حساب کاربری")}
    >
      <Icon i={2} />
    </button>
  );
  return (
    <>
      <header>
        <button className="mobile" aria-label="منو" onClick={() => open("منو")}>
          <Icon i={0} />
        </button>
        <Link prefetch={false} className="brand" href="/">
          {brand}
        </Link>
        <nav>{menu}</nav>
        <div className="tools">
          <button aria-label="جستجو" onClick={() => open("جستجو")}>
            <Icon i={1} />
          </button>
          {account}
          <Link
            prefetch={false}
            href="/cart"
            aria-label={"سبد خرید " + fa(count)}
          >
            <Icon i={3} />
            {count > 0 && <sup>{fa(count)}</sup>}
          </Link>
        </div>
      </header>
      {panel && (
        <Modal title={panel} onClose={() => open("")}>
          {panel === "منو" ? (
            <nav>
              {menu}
              <Link prefetch={false} href="/gallery">
                گالری تصاویر
              </Link>
              <button onClick={() => open("حساب کاربری")}>حساب کاربری</button>
            </nav>
          ) : panel === "جستجو" ? (
            <form action="/search">
              <label>
                جستجو در زیورآلات
                <input
                  autoFocus
                  name="q"
                  required
                  maxLength={100}
                  placeholder="مثلاً انگشتر"
                />
              </label>
              <button className="btn">جستجو</button>
            </form>
          ) : (
            <>
              <h2>حساب کاربری</h2>
              <p>
                ورود و ثبت‌نام هنوز فعال نیست. می‌توانید بدون ورود سبد خرید را
                بررسی کنید.
              </p>
              <Link prefetch={false} className="btn" href="/cart">
                سبد خرید
              </Link>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
